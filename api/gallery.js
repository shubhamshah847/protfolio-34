import fs from "node:fs/promises";
import path from "node:path";
import { galleryCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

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
    position: String(input.position || "50% 50%").trim(),
    accent: String(input.accent || "#ef4444").trim(),
    updatedAt: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const gallery = await galleryCollection().catch(() => null);
      if (!gallery) {
        return res.status(200).json({ ok: true, data: await readFallbackGallery() });
      }
      const data = await gallery.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
      return res.status(200).json({ ok: true, data });
    } catch (err) {
      console.error("Gallery get failed:", err);
      return res.status(500).json({ ok: false, error: "Failed to fetch gallery" });
    }
  }

  if (!requireAdmin(req, res)) return;

  if (req.method === "POST") {
    try {
      const image = normalizeImage(req.body);
      if (!image.src) return res.status(400).json({ ok: false, error: "Image URL or file is required." });

      const gallery = await galleryCollection().catch(() => null);
      if (gallery) {
        await gallery.replaceOne({ id: image.id }, image, { upsert: true });
        return res.status(200).json({ ok: true, data: image });
      }

      const existing = await readFallbackGallery();
      const updated = existing.some((item) => item.id === image.id)
        ? existing.map((item) => (item.id === image.id ? image : item))
        : [image, ...existing];
      await writeFallbackGallery(updated);
      return res.status(200).json({ ok: true, data: image });
    } catch (err) {
      console.error("Gallery save failed:", err);
      return res.status(500).json({ ok: false, error: "Failed to save image" });
    }
  }

  if (req.method === "DELETE") {
    try {
      const id = String(req.query?.id || req.url.split("/").filter(Boolean).pop()).trim();
      if (!id) return res.status(400).json({ ok: false, error: "Image id is required." });

      const gallery = await galleryCollection().catch(() => null);
      if (gallery) {
        const result = await gallery.deleteOne({ id });
        if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Image not found." });
        return res.status(200).json({ ok: true });
      }

      const existing = await readFallbackGallery();
      const filtered = existing.filter((item) => item.id !== id);
      if (filtered.length === existing.length) return res.status(404).json({ ok: false, error: "Image not found." });
      await writeFallbackGallery(filtered);
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error("Gallery delete failed:", err);
      return res.status(500).json({ ok: false, error: "Failed to delete image" });
    }
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
