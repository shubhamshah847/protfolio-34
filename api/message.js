import { messagesCollection } from "./lib/mongo.js";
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

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const { page, limit } = getPageOptions(req.query);
      const skip = (page - 1) * limit;
      const messages = await messagesCollection();
      const total = await messages.countDocuments();
      const data = await messages
        .find({}, { projection: { _id: 0 } })
        .sort({ receivedAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray();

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
    } catch (error) {
      console.error("Mongo messages read failed:", error.message);
      return res.status(503).json({ ok: false, error: "Messages are temporarily unavailable." });
    }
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

    const messages = await messagesCollection();
    await messages.insertOne({
      id: String(Date.now()),
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
      receivedAt: new Date().toISOString(),
    });

    return res.status(200).json({ ok: true, message: "Message received." });
  }

  if (req.method === "DELETE") {
    try {
      const messageId = req.query?.id || req.url.split("/").filter(Boolean).pop();
      const messages = await messagesCollection();
      const result = await messages.deleteOne({ id: messageId });

      if (result.deletedCount === 0) {
        return res.status(404).json({ error: "Message not found." });
      }

      return res.status(200).json({ ok: true, message: "Message deleted." });
    } catch (error) {
      console.error("Mongo message delete failed:", error.message);
      return res.status(503).json({ ok: false, error: "Message deletion is temporarily unavailable." });
    }
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ error: "Method not allowed" });
}