import { messagesCollection } from "./lib/mongo.js";

const recentSubmissions = new Map();
const COOLDOWN_MS = 60 * 1000;
const MIN_MESSAGE_LENGTH = 20;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function pruneExpiredCooldowns(now) {
  for (const [key, timestamp] of recentSubmissions.entries()) {
    if (now - timestamp >= COOLDOWN_MS) recentSubmissions.delete(key);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const now = Date.now();
  pruneExpiredCooldowns(now);

  const { name, email, message } = req.body || {};
  const requester = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
  const lastSubmission = recentSubmissions.get(requester) || 0;
  if (now - lastSubmission < COOLDOWN_MS) {
    return res.status(429).json({ error: "Please wait one minute before sending another message." });
  }

  const trimmedName = String(name || "").trim();
  const trimmedEmail = String(email || "").trim();
  const trimmedMessage = String(message || "").trim();

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({ error: "name, email and message are all required." });
  }
  if (trimmedName.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.` });
  }
  if (trimmedEmail.length > MAX_EMAIL_LENGTH || !isValidEmail(trimmedEmail)) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }
  if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be at least ${MIN_MESSAGE_LENGTH} characters.` });
  }
  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` });
  }

  const submission = {
    id: String(now),
    name: trimmedName,
    email: trimmedEmail,
    message: trimmedMessage,
    receivedAt: new Date(now).toISOString(),
  };

  try {
    const messages = await messagesCollection();
    await messages.insertOne(submission);
    recentSubmissions.set(requester, now);
    return res.status(200).json({ ok: true, message: "Message saved to the portfolio inbox." });
  } catch (error) {
    console.error("Failed to save contact message:", error.message);
    return res.status(503).json({ error: "Inbox is temporarily unavailable. Please try again shortly." });
  }
}
