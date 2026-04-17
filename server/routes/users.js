import { Router } from "express";
import bcrypt from "bcryptjs";

import { User } from "../models/User.js";
import { Session } from "../models/Session.js";
import { auth } from "../middleware/auth.js";

const router = Router();

function toDisplayName(user) {
  return user?.display_name || `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "User";
}

async function buildActivity(userId) {
  const sessions = await Session.find({
    status: "completed",
    $or: [{ teacherId: userId }, { studentId: userId }]
  })
    .populate("teacherId", "first_name last_name display_name")
    .populate("studentId", "first_name last_name display_name")
    .sort({ completedAt: -1 });

  const reviews = [];
  let totalRating = 0;
  let ratingCount = 0;
  let taughtHours = 0;

  for (const session of sessions) {
    const isTeacher = String(session.teacherId?._id || session.teacherId) === String(userId);

    if (isTeacher) {
      taughtHours += Number(session.actualDuration || session.duration || 0) / 60;
      if (session.studentReview?.rating) {
        totalRating += session.studentReview.rating;
        ratingCount += 1;
        reviews.push({
          id: `${session._id}-student`,
          text: session.studentReview.text || "",
          rating: session.studentReview.rating,
          reviewer: toDisplayName(session.studentId),
          date: session.studentReview.createdAt ? new Date(session.studentReview.createdAt).toLocaleDateString() : ""
        });
      }
    } else if (session.teacherReview?.rating) {
      totalRating += session.teacherReview.rating;
      ratingCount += 1;
      reviews.push({
        id: `${session._id}-teacher`,
        text: session.teacherReview.text || "",
        rating: session.teacherReview.rating,
        reviewer: toDisplayName(session.teacherId),
        date: session.teacherReview.createdAt ? new Date(session.teacherReview.createdAt).toLocaleDateString() : ""
      });
    }
  }

  return {
    stats: {
      totalSessions: sessions.length,
      avgRating: ratingCount > 0 ? totalRating / ratingCount : 0,
      hoursTaught: Math.round(taughtHours * 10) / 10,
      successRate: sessions.length > 0 ? 100 : 0
    },
    reviews
  };
}

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const fields = ["first_name", "last_name", "location", "bio", "photo_url", "skills"];
    for (const f of fields) {
      if (req.body[f] !== undefined) user[f] = req.body[f];
    }
    user.display_name = `${user.first_name} ${user.last_name}`.trim();
    await user.save();

    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/me/password", auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const ok = await bcrypt.compare(String(currentPassword), user.password_hash);
    if (!ok) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password_hash = await bcrypt.hash(String(newPassword), 10);
    await user.save();

    return res.json({ message: "Password updated" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.delete("/me", auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.userId);
    return res.json({ message: "Account deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/me/activity", auth, async (req, res) => {
  try {
    return res.json(await buildActivity(req.userId));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/users/:id/activity", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(await buildActivity(req.params.id));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
