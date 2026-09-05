import { messages } from "./data/messages.js";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({ count: messages.length, submissions: messages });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, message } = req.body || {};
  const trimmedName = String(name || "").trim();
  const trimmedEmail = String(email || "").trim();
  const trimmedMessage = String(message || "").trim();

  if (!trimmedName || !trimmedEmail || !trimmedMessage) {
    return res.status(400).json({ error: "name, email and message are all required." });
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

  messages.push(submission);
  console.log("New contact form submission:", submission);

  return res.status(200).json({ ok: true, message: "Message received." });
}
