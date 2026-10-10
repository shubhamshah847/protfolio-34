import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { galleryCollection } from "../lib/mongo.js";
import { requireAdmin } from "../lib/admin.js";

const router = Router();

const FALLBACK_GALLERY_PATH = path.resolve(process.cwd(), "data", "gallery.json");

async function readFallbackGallery() {
  try {
    await fs.mkdir(path.dirname(FALLBACK_GALLERY_PATH), { recursive: true });
    const raw = await fs.readFile(FALLBACK_GALLERY_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

async function writeFallbackGallery(items) {
  await fs.mkdir(path.dirname(FALLBACK_GALLERY_PATH), { recursive: true });
  await fs.writeFile(FALLBACK_GALLERY_PATH, JSON.stringify(items, null, 2), "utf8");
}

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

async function getGalleryData() {
  try {
    const gallery = await galleryCollection();
    const data = await gallery.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
    return { source: "mongo", data };
  } catch (err) {
    console.warn("Mongo gallery unavailable; using JSON fallback.", err.message);
    return { source: "fallback", data: await readFallbackGallery() };
  }
}

router.get("/", async (_req, res) => {
  try {
    const { data } = await getGalleryData();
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

    const gallery = await galleryCollection().catch(() => null);
    if (gallery) {
      await gallery.replaceOne({ id: image.id }, image, { upsert: true });
      return res.json({ ok: true, data: image });
    }

    const existing = await readFallbackGallery();
    const updated = existing.some((item) => item.id === image.id)
      ? existing.map((item) => (item.id === image.id ? image : item))
      : [image, ...existing];
    await writeFallbackGallery(updated);
    return res.json({ ok: true, data: image });
  } catch (err) {
    console.error("Gallery save error:", err);
    return res.status(500).json({ ok: false, error: "Failed to save image" });
  }
});

router.delete("/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const gallery = await galleryCollection().catch(() => null);
    if (gallery) {
      const result = await gallery.deleteOne({ id: req.params.id });
      if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Image not found." });
      return res.json({ ok: true });
    }

    const existing = await readFallbackGallery();
    const filtered = existing.filter((item) => item.id !== req.params.id);
    if (filtered.length === existing.length) {
      return res.status(404).json({ ok: false, error: "Image not found." });
    }
    await writeFallbackGallery(filtered);
    return res.json({ ok: true });
  } catch (err) {
    console.error("Gallery delete error:", err);
    return res.status(500).json({ ok: false, error: "Failed to delete image" });
  }
});

export default router;
