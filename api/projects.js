import { projectsCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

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

export default async function handler(req, res) {
  const projects = await projectsCollection();

  if (req.method === "GET") {
    const data = await projects.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray();
    return res.status(200).json({ ok: true, data });
  }

  if (!requireAdmin(req, res)) return;

  if (req.method === "POST") {
    const project = normalizeProject(req.body);
    await projects.replaceOne({ id: project.id }, project, { upsert: true });
    return res.status(200).json({ ok: true, data: project });
  }

  if (req.method === "DELETE") {
    const id = String(req.query?.id || "").trim();
    if (!id) return res.status(400).json({ ok: false, error: "Project id is required." });
    const result = await projects.deleteOne({ id });
    if (!result.deletedCount) return res.status(404).json({ ok: false, error: "Project not found." });
    return res.status(200).json({ ok: true });
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
