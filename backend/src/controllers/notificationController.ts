import { Response } from "express";
import { RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      [req.user!.id]
    );
    const unreadCount = rows.filter((n) => !n.is_read).length;
    return sendSuccess(res, { items: rows, unread_count: unreadCount });
  } catch (error) {
    console.error("GetNotifications error:", error);
    return sendError(res, "Gagal mengambil notifikasi");
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?",
      [req.params.id, req.user!.id]
    );
    return sendSuccess(res, null, "Notifikasi ditandai dibaca");
  } catch (error) {
    console.error("MarkAsRead error:", error);
    return sendError(res, "Gagal memperbarui notifikasi");
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await db.query("UPDATE notifications SET is_read = TRUE WHERE user_id = ?", [
      req.user!.id,
    ]);
    return sendSuccess(res, null, "Semua notifikasi ditandai dibaca");
  } catch (error) {
    console.error("MarkAllAsRead error:", error);
    return sendError(res, "Gagal memperbarui notifikasi");
  }
};
