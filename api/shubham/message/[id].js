import handler from "../../message.js";

export default function messageByIdHandler(req, res) {
  req.query = { ...req.query, id: req.query?.id || req.url.split("/").filter(Boolean).pop() };
  return handler(req, res);
}
