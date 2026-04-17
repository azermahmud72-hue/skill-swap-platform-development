import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Session } from "../models/Session.js";
import { User } from "../models/User.js";
import { Skill } from "../models/Skill.js";
import { Notification } from "../models/Notification.js";
import { auth } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  dest: path.join(__dirname, "../uploads"),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const router = Router();

router.get("/", auth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {
      $or: [{ teacherId: req.userId }, { studentId: req.userId }]
    };
    if (status) filter.status = status;

    const sessions = await Session.find({
      ...filter
    })
      .populate("teacherId", "first_name last_name display_name photo_url")
      .populate("studentId", "first_name last_name display_name photo_url")
      .sort({ scheduledAt: -1 });

    return res.json({ sessions });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { teacherId, skillId, skillTitle, scheduledAt, duration, format, notes } = req.body || {};
    if (!teacherId || !skillTitle || !scheduledAt || !duration) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    if (String(teacherId) === String(req.userId)) {
      return res.status(400).json({ message: "Cannot create session with yourself" });
    }

    const student = await User.findById(req.userId);
    if (!student) return res.status(404).json({ message: "User not found" });
    if ((student.time_balance ?? 0) < Number(duration) / 60) {
      return res.status(400).json({ message: "Insufficient time balance" });
    }

    if (skillId) {
      const skill = await Skill.findById(skillId);
      if (!skill) return res.status(404).json({ message: "Skill not found" });
    }

    const session = await Session.create({
      teacherId,
      studentId: req.userId,
      skillId,
      skillTitle,
      scheduledAt: new Date(scheduledAt),
      duration,
      format: format || "online",
      notes: notes || ""
    });

    await Notification.create({
      userId: teacherId,
      type: "session_request",
      title: `${student.display_name || `${student.first_name} ${student.last_name}`.trim()} sent a session request`,
      body: `${skillTitle} - ${duration} min`,
      relatedId: session._id
    });

    const io = req.app.get("io");
    if (io) io.to(String(teacherId)).emit("notification:new", { type: "session_request" });

    const populated = await session.populate([
      { path: "teacherId", select: "first_name last_name display_name photo_url" },
      { path: "studentId", select: "first_name last_name display_name photo_url" }
    ]);

    return res.status(201).json({ session: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate("teacherId", "first_name last_name display_name photo_url")
      .populate("studentId", "first_name last_name display_name photo_url");
    if (!session) return res.status(404).json({ message: "Not found" });

    const isParticipant =
      String(session.teacherId?._id || session.teacherId) === String(req.userId) ||
      String(session.studentId?._id || session.studentId) === String(req.userId);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id/accept", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Not found" });
    if (String(session.teacherId) !== String(req.userId)) {
      return res.status(403).json({ message: "Only teacher can accept" });
    }
    if (session.status !== "pending") {
      return res.status(400).json({ message: "Can only accept pending sessions" });
    }

    session.status = "accepted";
    await session.save();

    await Notification.create({
      userId: session.studentId,
      type: "session_accepted",
      title: "Your session request was accepted!",
      body: session.skillTitle,
      relatedId: session._id
    });

    const io = req.app.get("io");
    if (io) io.to(String(session.studentId)).emit("notification:new", { type: "session_accepted" });

    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id/reject", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Not found" });
    if (String(session.teacherId) !== String(req.userId)) {
      return res.status(403).json({ message: "Only teacher can reject" });
    }

    session.status = "cancelled";
    session.cancelledAt = new Date();
    session.cancelledBy = req.userId;
    session.cancelReason = req.body?.reason || "";
    await session.save();

    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id/start", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Not found" });

    const isParticipant =
      String(session.teacherId) === String(req.userId) ||
      String(session.studentId) === String(req.userId);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    if (!["accepted", "active"].includes(session.status)) {
      return res.status(400).json({ message: "Must be accepted first" });
    }

    if (session.status !== "active") {
      session.status = "active";
      session.startedAt = session.startedAt || new Date();
      await session.save();
    }

    const io = req.app.get("io");
    if (io) {
      io.to(String(session.teacherId)).emit("session:started", {
        sessionId: session._id,
        roomName: session.roomName
      });
      io.to(String(session.studentId)).emit("session:started", {
        sessionId: session._id,
        roomName: session.roomName
      });
    }

    return res.json({
      session,
      roomName: session.roomName,
      roomUrl: `https://meet.jit.si/${session.roomName}`
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id/end", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session || session.status !== "active") {
      return res.status(400).json({ message: "Not active" });
    }

    const isParticipant =
      String(session.teacherId) === String(req.userId) ||
      String(session.studentId) === String(req.userId);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    const startedAt = session.startedAt ? new Date(session.startedAt).getTime() : Date.now();
    const actualMinutes = Math.round((Date.now() - startedAt) / 60000);
    const actualHours = Math.max(0.5, actualMinutes / 60);

    session.status = "completed";
    session.completedAt = new Date();
    session.actualDuration = actualMinutes;
    await session.save();

    const teacher = await User.findById(session.teacherId);
    const student = await User.findById(session.studentId);
    if (!teacher || !student) {
      return res.status(404).json({ message: "User not found" });
    }

    teacher.time_balance = (teacher.time_balance || 0) + actualHours;
    student.time_balance = Math.max(0, (student.time_balance || 0) - actualHours);
    await teacher.save();
    await student.save();

    if (session.skillId) {
      await Skill.findByIdAndUpdate(session.skillId, { $inc: { total_sessions: 1 } });
    }

    const io = req.app.get("io");
    if (io) {
      io.to(String(session.teacherId)).emit("balance:updated", {
        balance: teacher.time_balance
      });
      io.to(String(session.studentId)).emit("balance:updated", {
        balance: student.time_balance
      });
    }

    return res.json({
      session,
      actualDuration: actualMinutes,
      hoursExchanged: actualHours
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/:id/review", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session || session.status !== "completed") {
      return res.status(400).json({ message: "Invalid" });
    }

    const { rating, text } = req.body || {};
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const review = {
      rating,
      text: text || "",
      createdAt: new Date()
    };

    if (String(session.teacherId) === String(req.userId)) {
      session.teacherReview = review;
    } else if (String(session.studentId) === String(req.userId)) {
      session.studentReview = review;
    } else {
      return res.status(403).json({ message: "Forbidden" });
    }

    await session.save();
    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const isParticipant =
      String(session.teacherId) === String(req.userId) ||
      String(session.studentId) === String(req.userId);

    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    const fields = ["status", "scheduledAt", "duration", "format", "notes", "actualDuration"];
    for (const f of fields) {
      if (req.body[f] !== undefined) session[f] = req.body[f];
    }

    if (session.status === "active" && !session.startedAt) session.startedAt = new Date();
    if (session.status === "completed" && !session.completedAt) session.completedAt = new Date();
    if (session.status === "cancelled" && !session.cancelledAt) {
      session.cancelledAt = new Date();
      session.cancelledBy = req.userId;
    }

    await session.save();
    return res.json({ session });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/:id/files", auth, upload.single("file"), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const isParticipant =
      String(session.teacherId) === String(req.userId) ||
      String(session.studentId) === String(req.userId);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });
    if (session.status !== "active") {
      return res.status(400).json({ message: "Invalid" });
    }
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const file = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.userId,
      url: `/uploads/${req.file.filename}`
    };

    session.sharedFiles.push(file);
    await session.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`room:${session.roomName}`).emit("file:shared", file);
    }

    return res.json({ file });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/:id/video", auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const isParticipant =
      String(session.teacherId) === String(req.userId) ||
      String(session.studentId) === String(req.userId);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    return res.json({ roomName: session.roomName });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
