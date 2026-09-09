import { Router } from "express";
import { projectsCollection } from "../lib/mongo.js";
import { requireAdmin } from "../lib/admin.js";

const router = Router();

function normalizeProject(input = {}) {
  return {
    id: String(input.id || input.name || Date.now()).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
    name: String(input.name || input.title || "project").trim(),
    title: String(input.title || "Untitled project").trim(),
    description: String(input.description || "").trim(),
    tags: Array.isArray(input.tags)
      ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : typeof input.tags === "string"
      ? input.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    github: String(input.github || "#").trim(),
    live: String(input.live || "#").trim(),
    accent: String(input.accent || "teal").trim(),
    image: String(input.image || "").trim(),
    updatedAt: new Date().toISOString(),
  };
}

router.get("/", async (_req, res) => {
  try {
    const projects = await projectsCollection();
    const data = await projects.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
    return res.json({ ok: true, data });
  } catch (err) {
    console.error("Failed to fetch projects:", err);
    return res.status(500).json({ ok: false, error: "Failed to fetch projects" });
  }
});

router.post("/", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const project = normalizeProject(req.body);
    const projects = await projectsCollection();
    await projects.replaceOne({ id: project.id }, project, { upsert: true });
    return res.json({ ok: true, data: project });
  } catch (err) {
    console.error("Failed to save project:", err);
    return res.status(500).json({ ok: false, error: "Failed to save project" });
  }
});

router.delete("/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const projects = await projectsCollection();
    const result = await projects.deleteOne({ id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Project not found." });
    return res.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete project:", err);
    return res.status(500).json({ ok: false, error: "Failed to delete project" });
  }
});

export default router;
