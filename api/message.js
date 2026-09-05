import { messages } from "./data/messages.js";
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getPageOptions(query = {}) {
  const requestedPage = Number.parseInt(query.page, 10);
  const requestedLimit = Number.parseInt(query.limit, 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), MAX_LIMIT)
    : DEFAULT_LIMIT;

  return { page, limit };
}

export default function handler(req, res) {
  if (req.method === "GET") {
    const { page, limit } = getPageOptions(req.query);
    const skip = (page - 1) * limit;
    const total = messages.length;
    const data = messages.slice().reverse().slice(skip, skip + limit);

    return res.status(200).json({
      ok: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: skip + data.length < total,
        hasPreviousPage: page > 1,
      },
    });
  }

  if (req.method === "POST") {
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

    messages.push({
      id: String(Date.now()),
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
      receivedAt: new Date().toISOString(),
    });

    return res.status(200).json({ ok: true, message: "Message received." });
  }

  if (req.method === "DELETE") {
    const messageId = req.query?.id || req.url.split("/").filter(Boolean).pop();
    const messageIndex = messages.findIndex((message) => message.id === messageId);

    if (messageIndex === -1) {
      return res.status(404).json({ error: "Message not found." });
    }

    messages.splice(messageIndex, 1);
    return res.status(200).json({ ok: true, message: "Message deleted." });
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ error: "Method not allowed" });
}