import crypto from "crypto";
import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest, UserRole } from "../types";
import { signToken } from "../utils/jwt";
import { logUserActivity } from "../utils/activityLogger";
import { comparePassword, hashPassword } from "../utils/password";
import { sendError, sendSuccess } from "../utils/response";

const formatDbErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { code?: string; message?: string };
  if (err?.code === "ECONNREFUSED") {
    return "Database MySQL belum aktif. Silakan klik Start pada MySQL di XAMPP Control Panel.";
  }
  if (err?.code === "ER_ACCESS_DENIED_ERROR") {
    return "Akses MySQL ditolak. Periksa DB_USER dan DB_PASSWORD di backend/.env.";
  }
  if (err?.code === "ER_NO_SUCH_TABLE" || err?.code === "ER_BAD_DB_ERROR") {
    return "Database fashora_db belum di-import. Jalankan file db.sql di MySQL/DBeaver.";
  }
  return fallback;
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, confirmPassword, agreeTerms } =
      req.body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return sendError(res, "Nama lengkap minimal 2 karakter", 400);
    }
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return sendError(res, "Format email tidak valid", 400);
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return sendError(res, "Password minimal 6 karakter", 400);
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return sendError(res, "Konfirmasi password tidak cocok", 400);
    }
    if (agreeTerms === false) {
      return sendError(res, "Anda harus menyetujui syarat dan ketentuan", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await db.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );
    if (existing.length > 0) {
      return sendError(res, "Email sudah terdaftar. Silakan login.", 409);
    }

    const passwordHash = await hashPassword(password);
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO users (name, email, phone, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 'customer', TRUE)`,
      [name.trim(), normalizedEmail, phone || null, passwordHash]
    );

    const userId = result.insertId;
    await db.query("INSERT IGNORE INTO carts (user_id) VALUES (?)", [userId]);
    await db.query("INSERT IGNORE INTO wishlists (user_id) VALUES (?)", [userId]);
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'promo', 'Selamat Datang di FASHORA!', 'Gunakan kode voucher FASHORA10 untuk diskon 10% belanja pertama Anda.', '/shop')`,
      [userId]
    );

    const token = signToken({
      id: userId,
      email: normalizedEmail,
      name: name.trim(),
      role: "customer",
    });

    await logUserActivity({
      userId,
      userName: name.trim(),
      userEmail: normalizedEmail,
      userRole: "customer",
      actionType: "register",
      description: "Membuat akun baru melalui halaman Register",
      req,
    });

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: userId,
          name: name.trim(),
          email: normalizedEmail,
          phone: phone || null,
          role: "customer",
          avatar_url: null,
        },
      },
      "Registrasi berhasil",
      201
    );
  } catch (error) {
    console.error("Register error:", error);
    return sendError(
      res,
      formatDbErrorMessage(error, "Gagal melakukan registrasi"),
      500
    );
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password) {
      return sendError(res, "Email dan password wajib diisi", 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return sendError(res, "Email atau password salah", 401);
    }

    const user = rows[0];
    if (!user.is_active) {
      return sendError(res, "Akun Anda dinonaktifkan. Hubungi admin.", 403);
    }

    const valid = await comparePassword(String(password), user.password_hash);
    if (!valid) {
      return sendError(res, "Email atau password salah", 401);
    }

    await db.query("INSERT IGNORE INTO carts (user_id) VALUES (?)", [user.id]);
    await db.query("INSERT IGNORE INTO wishlists (user_id) VALUES (?)", [user.id]);
    await db.query(
      "UPDATE users SET login_count = login_count + 1, last_login_at = NOW() WHERE id = ?",
      [user.id]
    );
    await logUserActivity({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role as UserRole,
      actionType: "login",
      description: `Login akun (${user.role})`,
      req,
    });

    const token = signToken(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role as UserRole,
      },
      rememberMe ? "30d" : "7d"
    );

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          avatar_url: user.avatar_url,
          gender: user.gender,
          birth_date: user.birth_date,
        },
      },
      "Login berhasil"
    );
  } catch (error) {
    console.error("Login error:", error);
    return sendError(
      res,
      formatDbErrorMessage(error, "Gagal melakukan login"),
      500
    );
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") {
      return sendError(res, "Email wajib diisi", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return sendError(res, "Email tidak ditemukan di sistem", 404);
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    await db.query(
      `UPDATE users SET reset_token = ?, reset_token_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?`,
      [resetToken, rows[0].id]
    );

    return sendSuccess(
      res,
      { resetToken },
      "Token reset password berhasil dibuat (berlaku 1 jam)"
    );
  } catch (error) {
    console.error("ForgotPassword error:", error);
    return sendError(res, "Gagal memproses permintaan lupa password");
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, token, newPassword, confirmPassword } = req.body;
    if (!email || !newPassword) {
      return sendError(res, "Email dan password baru wajib diisi", 400);
    }
    if (String(newPassword).length < 6) {
      return sendError(res, "Password baru minimal 6 karakter", 400);
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return sendError(res, "Konfirmasi password baru tidak cocok", 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, reset_token, reset_token_expires FROM users WHERE email = ?`,
      [normalizedEmail]
    );
    if (rows.length === 0) {
      return sendError(res, "Akun tidak ditemukan", 404);
    }

    const user = rows[0];
    if (token && user.reset_token && user.reset_token !== token) {
      return sendError(res, "Token reset tidak valid", 400);
    }

    const passwordHash = await hashPassword(String(newPassword));
    await db.query(
      `UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?`,
      [passwordHash, user.id]
    );

    return sendSuccess(res, null, "Password berhasil diperbarui. Silakan login kembali.");
  } catch (error) {
    console.error("ResetPassword error:", error);
    return sendError(res, "Gagal mereset password");
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user) {
      await db.query(
        "UPDATE users SET logout_count = logout_count + 1, last_logout_at = NOW() WHERE id = ?",
        [req.user.id]
      );
      await logUserActivity({
        userId: req.user.id,
        userName: req.user.name,
        userEmail: req.user.email,
        userRole: req.user.role,
        actionType: "logout",
        description: `Logout akun (${req.user.role})`,
        req,
      });
    }
  } catch (error) {
    console.warn("Logout tracking warning:", error);
  }
  return sendSuccess(res, null, "Logout berhasil");
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Unauthorized", 401);
    }
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, name, email, phone, role, avatar_url, gender, birth_date, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return sendError(res, "User tidak ditemukan", 404);
    }
    return sendSuccess(res, rows[0]);
  } catch (error) {
    console.error("GetMe error:", error);
    return sendError(res, "Gagal mengambil data pengguna");
  }
};
