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
    tags: Array.isArray(input.tags) ? input.tags.map((tag) => String(tag).trim()).filter(Boolean) : [],
    github: String(input.github || "#").trim(),
    live: String(input.live || "#").trim(),
    accent: String(input.accent || "blue").trim(),
    updatedAt: new Date().toISOString(),
  };
}

router.get("/", async (_req, res) => {
  const projects = await projectsCollection();
  const data = await projects.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
  return res.json({ ok: true, data });
});

router.post("/", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const project = normalizeProject(req.body);
  const projects = await projectsCollection();
  await projects.replaceOne({ id: project.id }, project, { upsert: true });
  return res.json({ ok: true, data: project });
});

router.delete("/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const projects = await projectsCollection();
  const result = await projects.deleteOne({ id: req.params.id });
  if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Project not found." });
  return res.json({ ok: true });
});

export default router;
