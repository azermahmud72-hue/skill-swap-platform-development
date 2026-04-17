import { Router } from "express";

import { Skill } from "../models/Skill.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/my", auth, async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.userId }).sort({ createdAt: -1 });
    return res.json({ skills });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { q, cat, city, format, page = 1, limit = 12 } = req.query;

    const filter = { is_active: true };
    if (cat && cat !== "all") filter.category = cat;
    if (city) filter.city = new RegExp(String(city), "i");
    if (format && format !== "all") filter.format = format;
    if (q) filter.$text = { $search: String(q) };

    const limitNum = Number(limit);
    const pageNum = Number(page);

    const total = await Skill.countDocuments(filter);
    const skills = await Skill.find(filter)
      .populate("userId", "first_name last_name display_name photo_url location is_online")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return res.json({
      skills,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/user/:userId", async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.params.userId, is_active: true });
    return res.json({ skills });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id).populate(
      "userId",
      "first_name last_name display_name photo_url location bio is_online"
    );
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    return res.json({ skill });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, category, level, duration, format, city } = req.body || {};
    if (!title || !category) {
      return res.status(400).json({ message: "Title and category required" });
    }

    const skill = await Skill.create({
      userId: req.userId,
      title,
      description,
      category,
      level,
      duration,
      format,
      city
    });
    return res.status(201).json({ skill });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const skill = await Skill.findOne({ _id: req.params.id, userId: req.userId });
    if (!skill) return res.status(404).json({ message: "Skill not found" });

    const fields = [
      "title",
      "description",
      "category",
      "level",
      "duration",
      "format",
      "city",
      "is_active"
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) skill[f] = req.body[f];
    }
    await skill.save();
    return res.json({ skill });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    await Skill.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    return res.json({ message: "Skill deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
