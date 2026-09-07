import { messagesCollection } from "./lib/mongo.js";

const recentSubmissions = new Map();
const COOLDOWN_MS = 60 * 1000;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
const MIN_MESSAGE_LENGTH = 20;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, message } = req.body || {};
  const requester = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
  const lastSubmission = recentSubmissions.get(requester) || 0;
  if (Date.now() - lastSubmission < COOLDOWN_MS) {
    return res.status(429).json({ error: "Please wait one minute before sending another message." });
  }
  const trimmedName = String(name || "").trim();
  const trimmedEmail = String(email || "").trim();
  const trimmedMessage = String(message || "").trim();

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({ error: "name, email and message are all required." });
  }
  if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be at least ${MIN_MESSAGE_LENGTH} characters.` });
  }

  if (!isValidEmail(trimmedEmail)) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }

  const submission = {
    id: String(Date.now()),
    name: trimmedName,
    email: trimmedEmail,
    message: trimmedMessage,
    receivedAt: new Date().toISOString(),
  };

  const messages = await messagesCollection();
  await messages.insertOne(submission);
  recentSubmissions.set(requester, Date.now());

  return res.status(200).json({ ok: true, message: "Message saved to the portfolio inbox." });
}
