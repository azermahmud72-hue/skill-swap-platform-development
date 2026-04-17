import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationKey: { type: String, required: true, index: true, alias: "conversationId" },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sender_name: { type: String, default: "", alias: "senderName" },
    text: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false, alias: "read" },
    attachments: [
      {
        filename: String,
        url: String,
        mimetype: String,
        size: Number
      }
    ]
  },
  { timestamps: true }
);

messageSchema.statics.getConversationKey = function getConversationKey(id1, id2) {
  return [id1.toString(), id2.toString()].sort().join("_");
};

export const Message = mongoose.model("Message", messageSchema);
export default Message;
