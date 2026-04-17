import mongoose from "mongoose";
import fs from "node:fs/promises";
import bcrypt from "bcryptjs";

import User from "../models/User.js";

export async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/skillswap";
  await mongoose.connect(uri);
  // eslint-disable-next-line no-console
  console.log("MongoDB connected:", uri);
}

function getDisplayName(firstName, lastName, email) {
  const fullName = `${firstName || ""} ${lastName || ""}`.trim();
  if (fullName) return fullName;
  return email?.split("@")[0] || "İstifadəçi";
}

export async function migrateLegacyJsonUsers(dataPath) {
  const existingCount = await User.countDocuments();
  if (existingCount > 0) return;

  try {
    const raw = await fs.readFile(dataPath, "utf8");
    const parsed = JSON.parse(raw || "{\"users\":[]}");
    const users = Array.isArray(parsed?.users) ? parsed.users : [];
    if (!users.length) return;

    const docs = await Promise.all(
      users.map(async (u) => {
        let passwordHash = u.password_hash || "";
        if (!passwordHash) {
          passwordHash = await bcrypt.hash("ChangeMe123!", 10);
        }
        return {
          email: String(u.email || "").toLowerCase(),
          passwordHash,
          firstName: String(u.first_name || "").trim(),
          lastName: String(u.last_name || "").trim(),
          displayName: String(u.display_name || "").trim() || getDisplayName(u.first_name, u.last_name, u.email),
          photoUrl: String(u.photo_url || ""),
          location: String(u.location || ""),
          bio: String(u.bio || ""),
          timeBalance: Number(u.time_balance || 5)
        };
      })
    );

    await User.insertMany(docs);
    // eslint-disable-next-line no-console
    console.log(`Migrated ${docs.length} users from legacy data.json`);
  } catch {
    // ignore migration errors if file is absent or malformed
  }
}
