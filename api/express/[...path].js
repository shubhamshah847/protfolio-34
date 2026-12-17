import app from "../../backend/server.js";

export default function handler(req, res) {
  const expressPrefix = "/api/express";
  const requestUrl = req.url || "/";

  if (requestUrl === expressPrefix) {
    req.url = "/";
  } else if (
    requestUrl.startsWith(`${expressPrefix}/`) ||
    requestUrl.startsWith(`${expressPrefix}?`)
  ) {
    req.url = requestUrl.slice(expressPrefix.length);
  }

  return app(req, res);
}
