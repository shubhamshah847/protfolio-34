import { siteCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

const SITE_DOC_ID = "site_config";

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const site = await siteCollection();
      const data = await site.findOne(
        { id: SITE_DOC_ID },
        { projection: { _id: 0, id: 0, projectsInitialized: 0 } }
      );
      return res.status(200).json({ ok: true, data: data || {} });
    } catch (err) {
      console.error("Failed to fetch site:", err);
      return res.status(503).json({ ok: false, error: "Failed to fetch site" });
    }
  }

  if (!requireAdmin(req, res)) return;

  if (req.method === "POST") {
    try {
      const site = await siteCollection();
      const siteData = { ...(req.body || {}) };
      delete siteData.id;
      delete siteData._id;
      delete siteData.projectsInitialized;
      const docToSave = { ...siteData, id: SITE_DOC_ID, updatedAt: new Date().toISOString() };
      await site.updateOne({ id: SITE_DOC_ID }, { $set: docToSave }, { upsert: true });
      return res.status(200).json({ ok: true, data: siteData });
    } catch (err) {
      console.error("Failed to save site:", err);
      return res.status(503).json({ ok: false, error: "Failed to save site" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
