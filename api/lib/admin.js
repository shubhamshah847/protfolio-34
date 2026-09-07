export function requireAdmin(req, res) {
  const email = String(req.headers["x-admin-email"] || "").trim();
  const code = String(req.headers["x-admin-code"] || "");

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_SECRET_CODE || email !== process.env.ADMIN_EMAIL || code !== process.env.ADMIN_SECRET_CODE) {
    res.status(401).json({ ok: false, error: "Admin access denied." });
    return false;
  }

  return true;
}
