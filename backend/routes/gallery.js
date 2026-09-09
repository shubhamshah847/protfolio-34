import { Router } from "express";
import { galleryCollection } from "../lib/mongo.js";
import { requireAdmin } from "../lib/admin.js";

const router = Router();

function normalizeImage(input = {}) {
  const id = String(input.id || input.title || Date.now())
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");

  return {
    id,
    src: String(input.src || "").trim(),
    title: String(input.title || "Portfolio frame").trim(),
    alt: String(input.alt || input.title || "Portfolio frame").trim(),
    caption: String(input.caption || "").trim(),
    tag: String(input.tag || "").trim(),
    position: String(input.position || "50% 50%").trim(),
    accent: String(input.accent || "#ef4444").trim(),
    updatedAt: new Date().toISOString(),
  };
}

router.get("/", async (_req, res) => {
  try {
    const gallery = await galleryCollection();
    const data = await gallery.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
    return res.json({ ok: true, data });
  } catch (err) {
    console.error("Gallery fetch error:", err);
    return res.status(500).json({ ok: false, error: "Failed to fetch gallery" });
  }
});

router.post("/", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const image = normalizeImage(req.body);
    if (!image.src) return res.status(400).json({ ok: false, error: "Image URL or file is required." });
    const gallery = await galleryCollection();
    await gallery.replaceOne({ id: image.id }, image, { upsert: true });
    return res.json({ ok: true, data: image });
  } catch (err) {
    console.error("Gallery save error:", err);
    return res.status(500).json({ ok: false, error: "Failed to save image" });
  }
});

router.delete("/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const gallery = await galleryCollection();
    const result = await gallery.deleteOne({ id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Image not found." });
    return res.json({ ok: true });
  } catch (err) {
    console.error("Gallery delete error:", err);
    return res.status(500).json({ ok: false, error: "Failed to delete image" });
  }
});

export default router;
