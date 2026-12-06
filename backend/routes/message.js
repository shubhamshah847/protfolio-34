import { Router } from "express";
import { messagesCollection } from "../lib/mongo.js";
import { requireAdmin } from "../lib/admin.js";

const router = Router();
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

router.get("/", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), MAX_LIMIT)
      : DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const messages = await messagesCollection();
    const total = await messages.countDocuments();
    const pageMessages = await messages
      .find({}, { projection: { _id: 0 } })
      .sort({ receivedAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    return res.json({
      ok: true,
      data: pageMessages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: skip + pageMessages.length < total,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Mongo messages read failed:", error.message);
    return res.status(503).json({ ok: false, error: "Messages are temporarily unavailable." });
  }
});

router.delete("/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const messages = await messagesCollection();
    const result = await messages.deleteOne({ id: req.params.id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ ok: false, error: "Message not found." });
    }

    return res.json({ ok: true, message: "Message deleted." });
  } catch (error) {
    console.error("Mongo message delete failed:", error.message);
    return res.status(503).json({ ok: false, error: "Message deletion is temporarily unavailable." });
  }
});

export default router;