import { AppError } from "../utils/AppError.js";

const VALID_TYPES = new Set(["lost", "found"]);
const VALID_STATUSES = new Set(["open", "claimed"]);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateCreateItem(req, res, next) {
  const { name, description, location, type } = req.body ?? {};

  if (!isNonEmptyString(name)) {
    return next(new AppError("A valid name is required", 400));
  }
  if (!isNonEmptyString(description)) {
    return next(new AppError("A valid description is required", 400));
  }
  if (!isNonEmptyString(location)) {
    return next(new AppError("A valid location is required", 400));
  }
  if (!VALID_TYPES.has(type)) {
    return next(new AppError('Type must be "lost" or "found"', 400));
  }

  if (
    req.body.category !== undefined &&
    req.body.category !== null &&
    req.body.category !== "" &&
    typeof req.body.category !== "string"
  ) {
    return next(new AppError("Category must be a string when provided", 400));
  }

  next();
}

export function validateUpdateItem(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return next(new AppError("Request body must be a JSON object", 400));
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return next(new AppError("At least one field is required to update", 400));
  }

  const allowed = new Set(["name", "description", "location", "type", "category"]);
  const forbidden = keys.filter((k) => !allowed.has(k));

  if (forbidden.length > 0) {
    return next(
      new AppError(`Cannot update field(s): ${forbidden.join(", ")}`, 400)
    );
  }

  if ("status" in body) {
    return next(
      new AppError(
        "Status cannot be updated directly; use the claim endpoint",
        400
      )
    );
  }

  if (body.name !== undefined && !isNonEmptyString(body.name)) {
    return next(new AppError("A valid name is required", 400));
  }
  if (body.description !== undefined && !isNonEmptyString(body.description)) {
    return next(new AppError("A valid description is required", 400));
  }
  if (body.location !== undefined && !isNonEmptyString(body.location)) {
    return next(new AppError("A valid location is required", 400));
  }
  if (body.type !== undefined && !VALID_TYPES.has(body.type)) {
    return next(new AppError('Type must be "lost" or "found"', 400));
  }
  if (
    body.category !== undefined &&
    body.category !== null &&
    body.category !== "" &&
    typeof body.category !== "string"
  ) {
    return next(new AppError("Category must be a string when provided", 400));
  }

  next();
}

export function validateListFilters(req, res, next) {
  const { type, status } = req.query;

  if (type !== undefined && !VALID_TYPES.has(type)) {
    return next(new AppError('Invalid type filter; use "lost" or "found"', 400));
  }
  if (status !== undefined && !VALID_STATUSES.has(status)) {
    return next(
      new AppError('Invalid status filter; use "open" or "claimed"', 400)
    );
  }

  next();
}

export function parseItemId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return next(new AppError("Invalid item ID", 400));
  }

  req.itemId = id;
  next();
}