import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "session_request",
        "session_accepted",
        "session_rejected",
        "session_started",
        "session_completed",
        "new_message",
        "new_review",
        "balance_update"
      ],
      required: true
    },
    title: { type: String, required: true },
    body: { type: String, default: "", alias: "description" },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false, alias: "read" }
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
