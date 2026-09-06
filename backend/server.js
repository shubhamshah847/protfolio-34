import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import contactRouter, { getSubmissions } from "./routes/contact.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URLS = (process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((url) => url.trim());
app.use(cors({ origin: FRONTEND_URLS, credentials: true }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "shubham-portfolio-backend" });
});

app.get("/messages", (_req, res) => {
  return res.json({ count: getSubmissions().length, submissions: getSubmissions() });
});

app.use("/api/contact", contactRouter);

// Basic 404 + error handling
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
