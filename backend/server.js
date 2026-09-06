import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import dotenv from "dotenv";
import contactRouter, { getSubmissions } from "./routes/contact.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URLS = (process.env.FRONTEND_URL || "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((url) => url.trim());
const MESSAGE_ADMIN_PASSWORD = process.env.MESSAGE_ADMIN_PASSWORD || "";
const messageGrants = new Map();

const getCookie = (req, name) => {
  const cookies = String(req.headers.cookie || "").split(";");
  const match = cookies.find((cookie) => cookie.trim().startsWith(`${name}=`));
  return match ? decodeURIComponent(match.trim().slice(name.length + 1)) : "";
};

app.use(cors({ origin: FRONTEND_URLS, credentials: true }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "shubham-portfolio-backend" });
});

app.get("/messages", (req, res) => {
  const authorization = String(req.headers.authorization || "");
  const bearerGrant = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const grant = bearerGrant || getCookie(req, "messages_grant");
  const expiresAt = messageGrants.get(grant);

  if (!expiresAt || expiresAt < Date.now()) {
    messageGrants.delete(grant);
    return res.status(404).json({ error: "Not found" });
  }

  return res.json({ count: getSubmissions().length, submissions: getSubmissions() });
});

app.post("/messages/access", (req, res) => {
  const suppliedPassword = String(req.body?.password || "");
  const configuredPassword = Buffer.from(MESSAGE_ADMIN_PASSWORD);
  const receivedPassword = Buffer.from(suppliedPassword);
  const passwordMatches = configuredPassword.length > 0
    && configuredPassword.length === receivedPassword.length
    && crypto.timingSafeEqual(configuredPassword, receivedPassword);

  if (req.body?.clicks !== 3 || !passwordMatches) {
    return res.status(404).json({ error: "Not found" });
  }

  const grant = crypto.randomUUID();
  messageGrants.set(grant, Date.now() + 10 * 60 * 1000);
  const secureCookie = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `messages_grant=${encodeURIComponent(grant)}; Max-Age=600; HttpOnly; SameSite=Strict; Path=/${secureCookie}`);
  return res.json({ expiresIn: 600 });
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
