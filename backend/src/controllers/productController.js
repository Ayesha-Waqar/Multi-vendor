const express = require("express")
const mongoose = require("mongoose")
const productRouter = express.Router()
const Product = require("../model/products")
const Event = require("../model/event")
const ErrorHandler = require("../utils/ErrorHandler");
const { cloudinary } = require("../config/cloudinary");
const { isSeller, isAuthenticated } = require("../middlewares/auth");
const catchAsyncErrors = require("../middlewares/catchAsyncError");
const Shop = require("../model/shopModel")
const Order = require("../model/orderModel")

// create products 
productRouter.post("/create-product", catchAsyncErrors(async (req, res, next) => {
    try {
        const shopId = req.body.shopId
        const shop = await Shop.findById(shopId)
        if (!shop) {
            return next(new ErrorHandler("Shop Id is invalid", 400))
        }

        let images = req.body.images

        if (!images) {
            return next(new ErrorHandler("Please upload at least one image", 400))
        }

        if (typeof images === "string") {
            images = [images]
        }

        const imagesLinks = await Promise.all(
            images.map(async (image) => {
                const result = await cloudinary.uploader.upload(image, {
                    folder: "images",
                })
                return {
                    public_id: result.public_id,
                    url: result.secure_url,
                }
            })
        )

        const productData = req.body
        productData.images = imagesLinks
        productData.shop = shop

        const product = await Product.create(productData)

        res.status(201).json({
            success: true,
            product,
        })
    }
    catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }
}))

//get all products 
productRouter.get(
  "/get-all-products",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const products = await Product.find().sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        products,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get shop products  (specific shop)
productRouter.get("/get-all-shop-products/:id" , catchAsyncErrors(async(req,res,next)=>{
    try{
        const shopId= req.params.id
        const products = await Product.find({shopId})
        res.status(200).json({
            success : true ,
            products
        })
    }
    catch (error) {
        return next(new ErrorHandler(error.message, 500));
    }

}))

//delete any product
productRouter.get(
  "/delete-shop-product/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const productId = req.params.id;

      const product = await Product.findByIdAndDelete(productId);

      if (!product) {
        return next(new ErrorHandler("Product not found", 400));
      }

      // Delete product images from Cloudinary
      if (product.images && product.images.length > 0) {
        for (const image of product.images) {
          if (image.public_id) {
            await cloudinary.uploader.destroy(image.public_id);
          }
        }
      }

      res.status(200).json({
        success: true,
        message: "Product deleted successfully",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// Create or update a product review
productRouter.put(
  "/create-new-review",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { user, rating, comment, productId, productName, orderId } = req.body;

    if (!productId && !productName) {
      return next(new ErrorHandler("Product ID is required", 400));
    }
    if (!comment || !comment.trim()) {
      return next(new ErrorHandler("Please write a review comment", 400));
    }

    let targetDoc = null;
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      targetDoc = await Product.findById(productId);
      if (!targetDoc) {
        targetDoc = await Event.findById(productId);
      }
    }
    if (!targetDoc && productName) {
      targetDoc =
        (await Product.findOne({ name: productName })) ||
        (await Event.findOne({ name: productName }));
    }

    if (!targetDoc) {
      return next(new ErrorHandler("Product not found", 404));
    }

    if (!Array.isArray(targetDoc.reviews)) {
      targetDoc.reviews = [];
    }

    const reviewUser = user || {
      _id: req.user._id,
      name: req.user.name,
      avatar: req.user.avatar,
    };

    const userIdStr = (reviewUser._id || req.user._id)?.toString();
    const numericRating = Number(rating) || 5;

    const existingReview = targetDoc.reviews.find(
      (rev) =>
        rev.user?._id?.toString() === userIdStr &&
        (!orderId || rev.orderId === orderId)
    );

    if (existingReview) {
      existingReview.rating = numericRating;
      existingReview.comment = comment.trim();
      existingReview.createdAt = new Date();
    } else {
      targetDoc.reviews.push({
        user: reviewUser,
        rating: numericRating,
        comment: comment.trim(),
        productId: targetDoc._id.toString(),
        orderId,
        createdAt: new Date(),
      });
    }

    const totalRatings = targetDoc.reviews.reduce(
      (acc, rev) => acc + (Number(rev.rating) || 5),
      0
    );
    targetDoc.ratings =
      targetDoc.reviews.length > 0
        ? totalRatings / targetDoc.reviews.length
        : 0;

    await targetDoc.save({ validateBeforeSave: false });

    if (orderId && productId) {
      await Order.updateOne(
        { _id: orderId, "cart._id": productId },
        { $set: { "cart.$.isReviewed": true } }
      );
    }

    res.status(200).json({
      success: true,
      message: "Review submitted successfully!",
      product: targetDoc,
    });
  })
);

module.exports = productRouter