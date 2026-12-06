const express = require("express");
const messageRouter = express.Router();
const Conversation = require("../model/conversation");
const Messages = require("../model/messages");
const User = require("../model/userModel");
const Shop = require("../model/shopModel");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middlewares/catchAsyncError");
const { isAuthenticated, isSeller } = require("../middlewares/auth");

// Create or get existing conversation between user and seller
messageRouter.post(
  "/create-conversation",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const { userId, sellerId } = req.body;
    if (!userId || !sellerId) {
      return next(
        new ErrorHandler("userId and sellerId are required", 400)
      );
    }

    let conversation = await Conversation.findOne({
      members: { $all: [userId, sellerId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        members: [userId, sellerId],
      });
    }

    res.status(200).json({
      success: true,
      conversation,
    });
  })
);

// Get all conversations for a user (with seller info)
messageRouter.get(
  "/get-user-conversations/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res) => {
    const conversations = await Conversation.find({
      members: { $in: [req.params.id] },
    }).sort({ updatedAt: -1 });

    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const otherId = conv.members.find((m) => m !== req.params.id);
        const shop = otherId
          ? await Shop.findById(otherId).select("name avatar")
          : null;
        return {
          ...conv.toObject(),
          partner: shop || { name: "Shop" },
        };
      })
    );

    res.status(200).json({
      success: true,
      conversations: enriched,
    });
  })
);

// Get all conversations for a seller (with user info)
messageRouter.get(
  "/get-seller-conversations/:id",
  isSeller,
  catchAsyncErrors(async (req, res) => {
    const conversations = await Conversation.find({
      members: { $in: [req.params.id] },
    }).sort({ updatedAt: -1 });

    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const otherId = conv.members.find((m) => m !== req.params.id);
        const user = otherId
          ? await User.findById(otherId).select("name avatar")
          : null;
        return {
          ...conv.toObject(),
          partner: user || { name: "Customer" },
        };
      })
    );

    res.status(200).json({
      success: true,
      conversations: enriched,
    });
  })
);

// Send a text message
messageRouter.post(
  "/send-message",
  catchAsyncErrors(async (req, res, next) => {
    const { conversationId, sender, text } = req.body;

    if (!conversationId || !sender) {
      return next(
        new ErrorHandler("conversationId and sender are required", 400)
      );
    }
    if (!text || !text.trim()) {
      return next(new ErrorHandler("Message text cannot be empty", 400));
    }

    const message = await Messages.create({
      conversationId,
      sender,
      text: text.trim(),
    });

    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: text.trim(),
      lastMessageId: sender,
    });

    res.status(201).json({
      success: true,
      message,
    });
  })
);

// Get all messages of a conversation
messageRouter.get(
  "/get-messages/:conversationId",
  catchAsyncErrors(async (req, res) => {
    const messages = await Messages.find({
      conversationId: req.params.conversationId,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      messages,
    });
  })
);

module.exports = messageRouter;
