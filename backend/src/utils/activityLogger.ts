import { Request } from "express";
import db from "../config/database";

export type ActivityType =
  | "register"
  | "login"
  | "logout"
  | "add_to_cart"
  | "checkout"
  | "payment";

export async function logUserActivity(params: {
  userId: number;
  userName: string;
  userEmail: string;
  userRole: "customer" | "admin";
  actionType: ActivityType;
  description: string;
  req?: Request;
}): Promise<void> {
  try {
    const ip =
      (params.req?.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
      params.req?.socket?.remoteAddress ||
      null;

    await db.query(
      `INSERT INTO user_activity_logs (user_id, user_name, user_email, user_role, action_type, description, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.userId,
        params.userName,
        params.userEmail,
        params.userRole,
        params.actionType,
        params.description,
        ip,
      ]
    );
  } catch (error) {
    console.warn("Failed to log user activity:", error);
  }
}
