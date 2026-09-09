import { siteCollection } from "./lib/mongo.js";
import { requireAdmin } from "./lib/admin.js";

const SITE_DOC_ID = "site_config";

export default async function handler(req, res) {
  const site = await siteCollection();

  if (req.method === "GET") {
    try {
      const data = await site.findOne({ id: SITE_DOC_ID }, { projection: { _id: 0, id: 0 } });
      return res.status(200).json({ ok: true, data: data || {} });
    } catch (err) {
      console.error("Failed to fetch site:", err);
      return res.status(500).json({ ok: false, error: "Failed to fetch site" });
    }
  }

  if (!requireAdmin(req, res)) return;

  if (req.method === "POST") {
    try {
      const siteData = req.body || {};
      const docToSave = { ...siteData, id: SITE_DOC_ID, updatedAt: new Date().toISOString() };
      await site.replaceOne({ id: SITE_DOC_ID }, docToSave, { upsert: true });
      return res.status(200).json({ ok: true, data: siteData });
    } catch (err) {
      console.error("Failed to save site:", err);
      return res.status(500).json({ ok: false, error: "Failed to save site" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
