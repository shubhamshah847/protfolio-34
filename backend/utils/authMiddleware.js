import { timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { ensureMongooseConnection } from "../lib/mongoose.js";

export default async function authMiddleware(req, res, next) {
  const secret = process.env.SERVICE_API_SECRET;
  if (!secret) {
    return res.status(503).json({ message: "Service authentication is not configured." });
  }

  const isGoogleCallback = req.path === "/auth/google/callback";
  let userId;

  if (isGoogleCallback) {
    try {
      const state = req.query.state;
      const decoded = typeof state === "string" ? jwt.verify(state, secret) : null;
      if (
        !decoded ||
        typeof decoded !== "object" ||
        decoded.purpose !== "google-oauth" ||
        typeof decoded.sub !== "string"
      ) {
        return res.status(401).json({ message: "Unauthorized access." });
      }
      userId = decoded.sub;
    } catch {
      return res.status(401).json({ message: "Unauthorized access." });
    }
  } else {
    const providedSecret = req.get("x-service-secret");
    if (
      typeof providedSecret !== "string" ||
      Buffer.byteLength(providedSecret) !== Buffer.byteLength(secret) ||
      !timingSafeEqual(Buffer.from(providedSecret), Buffer.from(secret))
    ) {
      return res.status(401).json({ message: "Unauthorized access." });
    }

    userId =
      req.params?._id ||
      req.query?._id ||
      req.body?._id;
    if (typeof userId === "string") {
      userId = userId.trim();
    }
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }
  }

  try {
    await ensureMongooseConnection();
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized access." });
    }
    req.user = user;
    req.params = { ...req.params, _id: user._id.toString() };
    return next();
  } catch (error) {
    return next(error);
  }
}
