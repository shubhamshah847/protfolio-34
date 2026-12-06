import { messagesCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function getPageOptions(query = {}) {
  const requestedPage = Number.parseInt(query.page, 10);
  const requestedLimit = Number.parseInt(query.limit, 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), MAX_LIMIT)
    : DEFAULT_LIMIT;

  return { page, limit };
}

function extractMessageId(req) {
  if (req.query?.id) return String(req.query.id).trim();
  const path = String(req.url || "").split("?")[0];
  const segment = path.split("/").filter(Boolean).pop() || "";
  if (!segment || segment === "message" || segment === "message.js") return "";
  return decodeURIComponent(segment).trim();
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!requireAdmin(req, res)) return;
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

  if (req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    try {
      const messageId = extractMessageId(req);
      if (!messageId) {
        return res.status(400).json({ ok: false, error: "Message id is required." });
      }
      const messages = await messagesCollection();
      const result = await messages.deleteOne({ id: messageId });

      if (result.deletedCount === 0) {
        return res.status(404).json({ ok: false, error: "Message not found." });
      }

      return res.status(200).json({ ok: true, message: "Message deleted." });
    } catch (error) {
      console.error("Mongo message delete failed:", error.message);
      return res.status(503).json({ ok: false, error: "Message deletion is temporarily unavailable." });
    }
  }

  res.setHeader("Allow", "GET, DELETE");
  return res.status(405).json({ error: "Method not allowed" });
}