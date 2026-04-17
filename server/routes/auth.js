import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { User } from "../models/User.js";

const router = Router();

function signToken(userId) {
  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET || "skillswap-local-secret",
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedPassword = String(password || "");
    const normalizedFirstName = String(firstName || "").trim();
    const normalizedLastName = String(lastName || "").trim();

    if (!normalizedEmail || !normalizedPassword || !normalizedFirstName || !normalizedLastName) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (normalizedPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const password_hash = await bcrypt.hash(normalizedPassword, 10);
    const user = await User.create({
      email: normalizedEmail,
      password_hash,
      first_name: normalizedFirstName,
      last_name: normalizedLastName,
      display_name: `${normalizedFirstName} ${normalizedLastName}`.trim()
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedPassword = String(password || "");

    if (!normalizedEmail || !normalizedPassword) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(normalizedPassword, user.password_hash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    user.is_online = true;
    user.last_seen = new Date();
    await user.save();

    const token = signToken(user._id);
    return res.json({ token, user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
