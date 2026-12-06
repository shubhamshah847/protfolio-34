import { Router } from "express";
import { siteCollection } from "../lib/mongo.js";
import { requireAdmin } from "../lib/admin.js";

const router = Router();
const SITE_DOC_ID = "site_config";

router.get("/", async (_req, res) => {
  try {
    const site = await siteCollection();
    const data = await site.findOne(
      { id: SITE_DOC_ID },
      { projection: { _id: 0, id: 0, projectsInitialized: 0 } }
    );
    return res.json({ ok: true, data: data || {} });
  } catch (err) {
    console.error("Failed to get site settings:", err);
    return res.status(503).json({ ok: false, error: "Failed to get site settings" });
  }
});

router.post("/", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const site = await siteCollection();
    const siteData = { ...(req.body || {}) };
    delete siteData.id;
    delete siteData._id;
    delete siteData.projectsInitialized;
    const docToSave = { ...siteData, id: SITE_DOC_ID, updatedAt: new Date().toISOString() };
    await site.updateOne({ id: SITE_DOC_ID }, { $set: docToSave }, { upsert: true });
    return res.json({ ok: true, data: siteData });
  } catch (err) {
    console.error("Failed to save site settings:", err);
    return res.status(503).json({ ok: false, error: "Failed to save site settings" });
  }
});

export default router;
