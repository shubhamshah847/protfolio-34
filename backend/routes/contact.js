import { Router } from "express";
import { messagesCollection } from "../lib/mongo.js";

const router = Router();
const recentSubmissions = new Map();
const COOLDOWN_MS = 60 * 1000;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
const MIN_MESSAGE_LENGTH = 20;

router.post("/", async (req, res) => {
  const { name, email, message } = req.body || {};
  const requester = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
  const lastSubmission = recentSubmissions.get(requester) || 0;
  if (Date.now() - lastSubmission < COOLDOWN_MS) {
    return res.status(429).json({ error: "Please wait one minute before sending another message." });
  }

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email and message are all required." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }
  if (String(message).trim().length < MIN_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be at least ${MIN_MESSAGE_LENGTH} characters.` });
  }

  const submission = {
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString(),
  };

  const messages = await messagesCollection();
  await messages.insertOne({ id: String(Date.now()), ...submission });
  recentSubmissions.set(requester, Date.now());

  return res.status(200).json({ ok: true, message: "Message saved to the portfolio inbox." });
});

export default router;
