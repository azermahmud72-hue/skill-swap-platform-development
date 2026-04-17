import { Router } from "express";
import mongoose from "mongoose";

import { Message } from "../models/Message.js";
import { User } from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/conversations", auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);

    const messages = await Message.aggregate([
      { $match: { $or: [{ senderId: userId }, { receiverId: userId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$conversationKey",
          lastMessage: { $first: "$text" },
          lastMessageAt: { $first: "$createdAt" },
          senderId: { $first: "$senderId" },
          receiverId: { $first: "$receiverId" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [{ $eq: ["$receiverId", userId] }, { $eq: ["$isRead", false] }]
                },
                1,
                0
              ]
            }
          }
        }
      },
      { $sort: { lastMessageAt: -1 } }
    ]);

    const conversations = [];
    for (const conv of messages) {
      const partnerId = String(conv.senderId) === String(req.userId) ? conv.receiverId : conv.senderId;
      const partner = await User.findById(partnerId).select(
        "first_name last_name display_name photo_url is_online"
      );
      if (partner) {
        conversations.push({
          id: conv._id,
          partner: partner.toSafeObject(),
          lastMessage: conv.lastMessage,
          lastMessageAt: conv.lastMessageAt,
          unreadCount: conv.unreadCount
        });
      }
    }

    return res.json({ conversations });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/:userId", auth, async (req, res) => {
  try {
    const key = Message.getConversationKey(req.userId, req.params.userId);
    const messages = await Message.find({ conversationKey: key }).sort({ createdAt: 1 }).limit(200);

    await Message.updateMany(
      { conversationKey: key, receiverId: req.userId, isRead: false },
      { isRead: true }
    );

    return res.json({ messages });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/:userId", auth, async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text?.trim()) return res.status(400).json({ message: "Text required" });

    const key = Message.getConversationKey(req.userId, req.params.userId);
    const message = await Message.create({
      conversationKey: key,
      senderId: req.userId,
      receiverId: req.params.userId,
      text: text.trim()
    });

    const io = req.app.get("io");
    if (io) io.to(req.params.userId).emit("message:new", message.toObject());

    return res.status(201).json({ message });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
