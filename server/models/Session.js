import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const sessionSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: "Skill" },
    skillTitle: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "active", "in_progress", "completed", "cancelled"],
      default: "pending"
    },
    format: { type: String, enum: ["online", "in_person"], default: "online" },
    scheduledAt: { type: Date, required: true },
    duration: { type: Number, required: true },
    actualDuration: { type: Number, default: 0 },
    roomName: { type: String, default: () => `ss-${uuidv4().slice(0, 8)}` },
    startedAt: { type: Date },
    completedAt: { type: Date },
    cancelledAt: { type: Date },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    cancelReason: { type: String },
    notes: { type: String, default: "" },
    sharedFiles: [
      {
        filename: String,
        originalName: String,
        mimetype: String,
        size: Number,
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        uploadedAt: { type: Date, default: Date.now },
        url: String
      }
    ],
    teacherReview: {
      rating: { type: Number, min: 1, max: 5 },
      text: String,
      createdAt: Date
    },
    studentReview: {
      rating: { type: Number, min: 1, max: 5 },
      text: String,
      createdAt: Date
    }
  },
  { timestamps: true }
);

export const Session = mongoose.model("Session", sessionSchema);
export default Session;
