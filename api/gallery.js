import { galleryCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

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
  const gallery = await galleryCollection();

  if (req.method === "GET") {
    try {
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
      await gallery.replaceOne({ id: image.id }, image, { upsert: true });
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
      const result = await gallery.deleteOne({ id });
      if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Image not found." });
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error("Gallery delete failed:", err);
      return res.status(500).json({ ok: false, error: "Failed to delete image" });
    }
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
