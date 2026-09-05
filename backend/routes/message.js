import { Router } from "express";
import { messages } from "../data/messages.js";

const router = Router();
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

router.get("/", (req, res) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), MAX_LIMIT)
    : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const total = messages.length;
  const pageMessages = messages.slice().reverse().slice(skip, skip + limit);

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
});

export default router;