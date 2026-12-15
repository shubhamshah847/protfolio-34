import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: true,
    },
    phone: String,
    isAdmin: {
      type: Boolean,
      default: false,
      select: false,
      immutable: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("user", userSchema);
