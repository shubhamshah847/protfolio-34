import { projectsCollection, siteCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

const SITE_DOC_ID = "site_config";

function normalizeProject(input = {}) {
  const rawId = String(input.id || input.name || Date.now())
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return {
    id: rawId || String(Date.now()),
    name: String(input.name || input.title || "project").trim(),
    title: String(input.title || "Untitled project").trim(),
    description: String(input.description || "").trim(),
    tags: Array.isArray(input.tags)
      ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : typeof input.tags === "string"
      ? input.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    github: String(input.github || "#").trim() || "#",
    live: String(input.live || "#").trim() || "#",
    accent: String(input.accent || "blue").trim(),
    updatedAt: new Date().toISOString(),
  };
}

function extractProjectId(req) {
  if (req.query?.id) return String(req.query.id).trim();
  const path = String(req.url || "").split("?")[0];
  const segment = path.split("/").filter(Boolean).pop() || "";
  if (!segment || segment === "projects" || segment === "projects.js") return "";
  return decodeURIComponent(segment).trim();
}

async function markProjectsInitialized() {
  const site = await siteCollection();
  await site.updateOne(
    { id: SITE_DOC_ID },
    { $set: { id: SITE_DOC_ID, projectsInitialized: true, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const [projects, site] = await Promise.all([projectsCollection(), siteCollection()]);
      const [data, siteDoc] = await Promise.all([
        projects.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).toArray(),
        site.findOne({ id: SITE_DOC_ID }, { projection: { _id: 0, projectsInitialized: 1 } }),
      ]);
      return res.status(200).json({
        ok: true,
        data,
        initialized: Boolean(siteDoc?.projectsInitialized || data.length > 0),
      });
    } catch (err) {
      console.error("Failed to fetch projects:", err);
      return res.status(503).json({ ok: false, error: "Projects are temporarily unavailable." });
    }
  }

  if (!requireAdmin(req, res)) return;

  if (req.method === "POST") {
    try {
      const body = req.body || {};
      if (!String(body.title || body.name || "").trim()) {
        return res.status(400).json({ ok: false, error: "Project title or name is required." });
      }
      const project = normalizeProject(body);
      const projects = await projectsCollection();
      await projects.replaceOne({ id: project.id }, project, { upsert: true });
      await markProjectsInitialized();
      return res.status(200).json({ ok: true, data: project });
    } catch (err) {
      console.error("Failed to save project:", err);
      return res.status(503).json({ ok: false, error: "Failed to save project." });
    }
  }

  if (req.method === "DELETE") {
    try {
      const id = extractProjectId(req);
      if (!id) return res.status(400).json({ ok: false, error: "Project id is required." });
      const [projects, site] = await Promise.all([projectsCollection(), siteCollection()]);
      const siteDoc = await site.findOne({ id: SITE_DOC_ID }, { projection: { _id: 0, projectsInitialized: 1 } });
      const wasInitialized = Boolean(siteDoc?.projectsInitialized);
      const result = await projects.deleteOne({ id });
      await markProjectsInitialized();
      if (!result.deletedCount && wasInitialized) {
        return res.status(404).json({ ok: false, error: "Project not found." });
      }
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error("Failed to delete project:", err);
      return res.status(503).json({ ok: false, error: "Failed to delete project." });
    }
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
