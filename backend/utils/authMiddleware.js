import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { ensureMongooseConnection } from "../lib/mongoose.js";

export default async function authMiddleware(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized access." });
  }

  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) {
    return res.status(503).json({ message: "Authentication is not configured." });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return res.status(401).json({ message: "Unauthorized access." });
  }

  if (!decoded || typeof decoded !== "object" || !decoded.id) {
    return res.status(401).json({ message: "Unauthorized access." });
  }

  try {
    await ensureMongooseConnection();
    const user = await userModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized access." });
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
