export function notFoundHandler(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  const statusCode = err.statusCode ?? 500;
  const message =
    err.isOperational ? err.message : "An unexpected error occurred";

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({ error: message });
}