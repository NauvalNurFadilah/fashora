import { Request } from "express";

export type UserRole = "customer" | "admin";

export interface JwtUserPayload {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: JwtUserPayload;
}
