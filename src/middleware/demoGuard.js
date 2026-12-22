import { AppError } from "../utils/AppError.js";

export function demoAdminGuard(req, res, next) {
  const role = process.env.DEMO_ROLE ?? "student";

  if (role !== "admin") {
    return next(new AppError("Admin access required", 403));
  }

  next();
}