import mongoose from "mongoose";

const connectedAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    provider: {
      type: String,
      default: "google",
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: String,
    expiryDate: Number,
    scopes: [String],
  },
  { timestamps: true }
);

connectedAccountSchema.index({ userId: 1, provider: 1 }, { unique: true });

export default mongoose.model("ConnectedAccount", connectedAccountSchema);
