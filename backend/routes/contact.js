import { Router } from "express";
import { messages } from "../data/messages.js";

const router = Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/", (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email and message are all required." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "That email address doesn't look right." });
  }

  const submission = {
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString(),
  };

  messages.push({ id: String(Date.now()), ...submission });

  return res.status(200).json({ ok: true, message: "Message received." });
});

export default router;
