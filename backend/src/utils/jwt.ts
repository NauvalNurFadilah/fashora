import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { JwtUserPayload } from "../types";

export const signToken = (
  payload: JwtUserPayload,
  expiresIn: string = env.jwtExpiresIn
): string => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: expiresIn as SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): JwtUserPayload => {
  return jwt.verify(token, env.jwtSecret) as JwtUserPayload;
};
