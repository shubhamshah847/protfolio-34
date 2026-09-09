export function requireAdmin(req, res) {
  const email = String(req.headers["x-admin-email"] || "").trim().toLowerCase();
  const code = req.headers["x-admin-code"];
  const expectedEmail = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const expectedCode = process.env.ADMIN_SECRET_CODE;

  if (!expectedEmail || !expectedCode) {
    res.status(503).json({ ok: false, error: "Admin login is not configured." });
    return false;
  }

  if (email !== expectedEmail || code !== expectedCode) {
    res.status(401).json({ ok: false, error: "Invalid admin credentials." });
    return false;
  }

  return true;
}
