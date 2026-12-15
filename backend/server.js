import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import contactRouter from "./routes/contact.js";
import messageRouter from "./routes/message.js";
import projectsRouter from "./routes/projects.js";
import siteRouter from "./routes/site.js";
import authMiddleware from "./utils/authMiddleware.js";
import { authGoogle, authGoogleCallback } from "./utils/googleConnect.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URLS = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      // Allow any localhost or 127.0.0.1 port
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      // Allow any local network IP for mobile testing (192.168.x.x, 10.x.x.x)
      if (/^https?:\/\/(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      // Allow explicit frontend URLs
      if (FRONTEND_URLS.length === 0 || FRONTEND_URLS.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "shubham-portfolio-backend" });
});

app.use("/api/contact", contactRouter);
app.use("/api/message", messageRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/site", siteRouter);

app.get("/auth/google", authGoogle);
app.get("/auth/google/callback", authMiddleware, authGoogleCallback);

// Basic 404 + error handling
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
