const express = require("express");
const Stripe = require("stripe");
const catchAsyncErrors = require("../middlewares/catchAsyncError");
const ErrorHandler = require("../utils/ErrorHandler");

const paymentRouter = express.Router();

// Create Stripe PaymentIntent
paymentRouter.post(
  "/process",
  catchAsyncErrors(async (req, res, next) => {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return next(
        new ErrorHandler(
          "Stripe secret key is not configured in backend/.env (STRIPE_SECRET_KEY)",
          500
        )
      );
    }

    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return next(new ErrorHandler("Invalid payment amount", 400));
    }

    const stripe = new Stripe(secretKey);
    const myPayment = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: "usd",
      metadata: {
        company: "Cartsy",
      },
    });

    res.status(200).json({
      success: true,
      client_secret: myPayment.client_secret,
    });
  })
);

// Send Stripe publishable key to frontend
paymentRouter.get(
  "/stripeapikey",
  catchAsyncErrors(async (req, res) => {
    res.status(200).json({
      stripeApikey: process.env.STRIPE_API_KEY || "",
    });
  })
);

module.exports = paymentRouter;
