import { Router } from "express";

import { Notification } from "../models/Notification.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.userId, isRead: false });
    return res.json({ notifications, unreadCount });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/read-all", auth, async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.userId, isRead: false }, { isRead: true });
    return res.json({ message: "All read" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id/read", auth, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    return res.json({ message: "Read" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
