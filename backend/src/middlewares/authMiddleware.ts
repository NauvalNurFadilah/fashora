import { NextFunction, Response } from "express";
import { AuthRequest } from "../types";
import { verifyToken } from "../utils/jwt";
import { sendError } from "../utils/response";

const extractBearerToken = (req: AuthRequest): string | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim();
};

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractBearerToken(req);
  if (!token) {
    return sendError(res, "Silakan login terlebih dahulu", 401);
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return sendError(res, "Sesi login tidak valid atau telah berakhir", 401);
  }
};

export const optionalAuth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const token = extractBearerToken(req);
  if (token) {
    try {
      req.user = verifyToken(token);
    } catch {
      req.user = undefined;
    }
  }
  next();
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return sendError(res, "Silakan login terlebih dahulu", 401);
  }
  if (req.user.role !== "admin") {
    return sendError(res, "Akses ditolak. Khusus administrator.", 403);
  }
  next();
};
