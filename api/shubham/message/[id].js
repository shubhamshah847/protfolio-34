import handler from "../../message.js";

export default function messageByIdHandler(req, res) {
  const path = String(req.url || "").split("?")[0];
  req.query = { ...req.query, id: req.query?.id || path.split("/").filter(Boolean).pop() };
  return handler(req, res);
}
