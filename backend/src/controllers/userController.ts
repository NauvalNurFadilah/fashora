import { Response } from "express";
import { RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest } from "../types";
import { comparePassword, hashPassword } from "../utils/password";
import { sendError, sendSuccess } from "../utils/response";

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, role, avatar_url, gender, birth_date, created_at
       FROM users WHERE id = ?`,
      [req.user!.id]
    );
    if (rows.length === 0) return sendError(res, "User tidak ditemukan", 404);
    return sendSuccess(res, rows[0]);
  } catch (error) {
    console.error("GetProfile error:", error);
    return sendError(res, "Gagal mengambil profil");
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, avatar_url, gender, birth_date } = req.body;
    await db.query(
      `UPDATE users SET
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        avatar_url = COALESCE(?, avatar_url),
        gender = COALESCE(?, gender),
        birth_date = COALESCE(?, birth_date)
       WHERE id = ?`,
      [
        name ? String(name).trim() : null,
        phone ?? null,
        avatar_url ?? null,
        gender ?? null,
        birth_date || null,
        req.user!.id,
      ]
    );

    const [updated] = await db.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, avatar_url, gender, birth_date FROM users WHERE id = ?",
      [req.user!.id]
    );
    return sendSuccess(res, updated[0], "Profil berhasil diperbarui");
  } catch (error) {
    console.error("UpdateProfile error:", error);
    return sendError(res, "Gagal memperbarui profil");
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return sendError(res, "Password baru minimal 6 karakter", 400);
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return sendError(res, "Konfirmasi password tidak cocok", 400);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT password_hash FROM users WHERE id = ?",
      [req.user!.id]
    );
    if (rows.length === 0) return sendError(res, "User tidak ditemukan", 404);

    const valid = await comparePassword(String(currentPassword), rows[0].password_hash);
    if (!valid) {
      return sendError(res, "Password saat ini salah", 400);
    }

    const newHash = await hashPassword(String(newPassword));
    await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [
      newHash,
      req.user!.id,
    ]);

    return sendSuccess(res, null, "Password berhasil diubah");
  } catch (error) {
    console.error("ChangePassword error:", error);
    return sendError(res, "Gagal mengganti password");
  }
};

export const getDashboardSummary = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const [orderStats] = await db.query<RowDataPacket[]>(
      `SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS total_spent,
        SUM(CASE WHEN status = 'unpaid' THEN 1 ELSE 0 END) AS unpaid_count,
        SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) AS processing_count,
        SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_count,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count
       FROM orders WHERE user_id = ?`,
      [userId]
    );

    const [wishlistStats] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(wi.id) AS wishlist_count
       FROM wishlist_items wi
       JOIN wishlists w ON wi.wishlist_id = w.id
       WHERE w.user_id = ?`,
      [userId]
    );

    const [recentOrders] = await db.query<RowDataPacket[]>(
      `SELECT id, order_number, total_amount, status, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 5`,
      [userId]
    );

    const [recentNotifications] = await db.query<RowDataPacket[]>(
      `SELECT id, type, title, message, is_read, created_at
       FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5`,
      [userId]
    );

    return sendSuccess(res, {
      summary: {
        ...orderStats[0],
        wishlist_count: wishlistStats[0]?.wishlist_count || 0,
      },
      recent_orders: recentOrders,
      recent_activities: recentNotifications,
    });
  } catch (error) {
    console.error("GetDashboardSummary error:", error);
    return sendError(res, "Gagal mengambil ringkasan dashboard");
  }
};
