import app from "../../backend/server.js";

export function dispatchToExpress(routePath) {
  return function handler(req, res) {
    const requestUrl = req.url || "";
    const queryIndex = requestUrl.indexOf("?");
    const query = queryIndex >= 0 ? requestUrl.slice(queryIndex) : "";

    req.url = `${routePath}${query}`;
    return app(req, res);
  };
}

export function dispatchGoogleTool(toolName) {
  const suffix = process.env.URI ? `-${process.env.URI}` : "";
  return dispatchToExpress(`/${toolName}${suffix}`);
}
