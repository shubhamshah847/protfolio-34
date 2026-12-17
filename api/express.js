import app from "../backend/server.js";

const googleToolRoutes = new Set([
  "list-events",
  "create-event",
  "list-emails",
  "send-email",
]);

export default function handler(req, res) {
  const requestUrl = new URL(req.url || "/", "http://localhost");
  const dispatch = requestUrl.searchParams.get("dispatch");
  let routePath;

  if (dispatch === "auth-google") {
    routePath = "/auth/google";
  } else if (dispatch === "auth-google-callback") {
    routePath = "/auth/google/callback";
  } else if (dispatch && googleToolRoutes.has(dispatch)) {
    const suffix = process.env.URI ? `-${process.env.URI}` : "";
    routePath = `/${dispatch}${suffix}`;
  } else {
    return res.status(404).json({ error: "Not found" });
  }

  requestUrl.searchParams.delete("dispatch");
  const query = requestUrl.searchParams.toString();
  req.url = `${routePath}${query ? `?${query}` : ""}`;
  return app(req, res);
}
