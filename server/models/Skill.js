import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, alias: "ownerId" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: [
        "Proqramlaşdırma",
        "Dizayn",
        "Musiqi",
        "Xarici Dillər",
        "Biznes",
        "Fitness",
        "Foto/Video",
        "Kulinariya",
        "Riyaziyyat",
        "Marketinq"
      ],
      required: true
    },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "intermediate"
    },
    duration: { type: Number, default: 1 },
    format: { type: String, enum: ["online", "in_person", "both"], default: "online" },
    city: { type: String, default: "" },
    rating: { type: Number, default: 0 },
    total_sessions: { type: Number, default: 0, alias: "totalSessions" },
    is_active: { type: Boolean, default: true, alias: "isActive" }
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, is_active: 1 });
skillSchema.index({ title: "text", description: "text" });

export const Skill = mongoose.model("Skill", skillSchema);
export default Skill;
