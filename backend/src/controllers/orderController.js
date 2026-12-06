const express = require("express");
const catchAsyncErrors = require("../middlewares/catchAsyncError");
const ErrorHandler = require("../utils/ErrorHandler");
const Order = require("../model/orderModel");
const Product = require("../model/products");
const { isSeller, isAuthenticated } = require("../middlewares/auth");

const orderRouter = express.Router();

// Create new order(s) grouped by shop
orderRouter.post(
  "/create-order",
  catchAsyncErrors(async (req, res, next) => {
    const { cart, shippingAddress, user, totalPrice, paymentInfo } = req.body;

    if (!Array.isArray(cart) || cart.length === 0) {
      return next(new ErrorHandler("Cart is empty", 400));
    }
    if (!shippingAddress || !user) {
      return next(
        new ErrorHandler("Shipping address and user information are required", 400)
      );
    }

    // Group cart items by shopId so each shop receives its own order
    const shopItemsMap = new Map();
    for (const item of cart) {
      const shopId = item.shopId || item.shop?._id || "default";
      if (!shopItemsMap.has(shopId)) {
        shopItemsMap.set(shopId, []);
      }
      shopItemsMap.get(shopId).push(item);
    }

    const orders = [];
    for (const [, items] of shopItemsMap) {
      const order = await Order.create({
        cart: items,
        shippingAddress,
        user,
        totalPrice: Number(totalPrice) || 0,
        paymentInfo: paymentInfo || { type: "Cash On Delivery" },
      });
      orders.push(order);
    }

    res.status(201).json({
      success: true,
      orders,
    });
  })
);

// Get all orders of a user
orderRouter.get(
  "/get-all-orders/:userId",
  catchAsyncErrors(async (req, res) => {
    const orders = await Order.find({ "user._id": req.params.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      orders,
    });
  })
);

// Get all orders of a seller/shop
orderRouter.get(
  "/get-seller-all-orders/:shopId",
  catchAsyncErrors(async (req, res) => {
    const orders = await Order.find({
      "cart.shopId": req.params.shopId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  })
);

// Update order status for seller
orderRouter.put(
  "/update-order-status/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ErrorHandler("Order not found with this id", 404));
    }

    if (req.body.status === "Transferred to delivery partner") {
      for (const item of order.cart) {
        const productId = item._id || item.id;
        const qty = Number(item.qty ?? item.quantity ?? 1);
        if (productId) {
          const product = await Product.findById(productId);
          if (product) {
            product.stock = Math.max(0, (product.stock || 0) - qty);
            product.sold_out = (product.sold_out || 0) + qty;
            await product.save({ validateBeforeSave: false });
          }
        }
      }
    }

    if (req.body.status === "Refund Success") {
      for (const item of order.cart) {
        const productId = item._id || item.id;
        const qty = Number(item.qty ?? item.quantity ?? 1);
        if (productId) {
          const product = await Product.findById(productId);
          if (product) {
            product.stock = (product.stock || 0) + qty;
            product.sold_out = Math.max(0, (product.sold_out || 0) - qty);
            await product.save({ validateBeforeSave: false });
          }
        }
      }
    }

    order.status = req.body.status;
    if (req.body.status === "Delivered") {
      order.deliveredAt = Date.now();
      order.paymentInfo.status = "Succeeded";
    }

    await order.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      order,
    });
  })
);

// Request a refund for a delivered order (user)
orderRouter.put(
  "/order-refund/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ErrorHandler("Order not found with this id", 404));
    }

    if (order.user?._id?.toString() !== req.user?._id?.toString()) {
      return next(
        new ErrorHandler("You are not authorized to refund this order", 403)
      );
    }

    if (
      order.status === "Processing refund" ||
      order.status === "Refund Success"
    ) {
      return next(
        new ErrorHandler(`Order is already ${order.status}`, 400)
      );
    }

    if (order.status !== "Delivered") {
      return next(
        new ErrorHandler("Only delivered orders can be refunded", 400)
      );
    }

    order.status = req.body.status || "Processing refund";
    await order.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      order,
      message: "Order refund request submitted successfully!",
    });
  })
);

module.exports = orderRouter;
