import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, alias: "passwordHash" },
    first_name: { type: String, required: true, trim: true, alias: "firstName" },
    last_name: { type: String, required: true, trim: true, alias: "lastName" },
    display_name: { type: String, trim: true, alias: "displayName" },
    photo_url: { type: String, default: "", alias: "photoUrl" },
    location: { type: String, default: "" },
    bio: { type: String, default: "" },
    skills: [{ type: String }],
    skills_to_learn: { type: [String], default: [], alias: "skillsToLearn" },
    time_balance: { type: Number, default: 5, alias: "timeBalance" },
    is_online: { type: Boolean, default: false, alias: "isOnline" },
    last_seen: { type: Date, default: Date.now, alias: "lastSeen" }
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ virtuals: true });
  obj.id = obj._id.toString();
  delete obj.password_hash;
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

export const User = mongoose.model("User", userSchema);
export default User;
