import { Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db, { withTransaction } from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

export const getAddresses = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_primary DESC, created_at DESC",
      [req.user!.id]
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetAddresses error:", error);
    return sendError(res, "Gagal mengambil daftar alamat");
  }
};

export const createAddress = async (req: AuthRequest, res: Response) => {
  try {
    const {
      label = "Rumah",
      recipient_name,
      phone,
      address_line,
      city,
      province,
      postal_code,
      is_primary = false,
    } = req.body;

    if (!recipient_name || !phone || !address_line || !city || !province || !postal_code) {
      return sendError(res, "Semua field alamat wajib diisi", 400);
    }

    const addressId = await withTransaction(async (conn) => {
      if (is_primary) {
        await conn.query("UPDATE user_addresses SET is_primary = FALSE WHERE user_id = ?", [
          req.user!.id,
        ]);
      }

      const [existing] = await conn.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM user_addresses WHERE user_id = ?",
        [req.user!.id]
      );
      const makePrimary = Boolean(is_primary) || existing[0].cnt === 0;

      const [result] = await conn.query<ResultSetHeader>(
        `INSERT INTO user_addresses
          (user_id, label, recipient_name, phone, address_line, city, province, postal_code, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user!.id,
          label,
          recipient_name,
          phone,
          address_line,
          city,
          province,
          postal_code,
          makePrimary,
        ]
      );
      return result.insertId;
    });

    return sendSuccess(res, { id: addressId }, "Alamat berhasil ditambahkan", 201);
  } catch (error) {
    console.error("CreateAddress error:", error);
    return sendError(res, "Gagal menambahkan alamat");
  }
};

export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    const {
      label,
      recipient_name,
      phone,
      address_line,
      city,
      province,
      postal_code,
      is_primary,
    } = req.body;

    await withTransaction(async (conn) => {
      if (is_primary) {
        await conn.query("UPDATE user_addresses SET is_primary = FALSE WHERE user_id = ?", [
          req.user!.id,
        ]);
      }
      await conn.query(
        `UPDATE user_addresses SET
          label = COALESCE(?, label),
          recipient_name = COALESCE(?, recipient_name),
          phone = COALESCE(?, phone),
          address_line = COALESCE(?, address_line),
          city = COALESCE(?, city),
          province = COALESCE(?, province),
          postal_code = COALESCE(?, postal_code),
          is_primary = COALESCE(?, is_primary)
         WHERE id = ? AND user_id = ?`,
        [
          label ?? null,
          recipient_name ?? null,
          phone ?? null,
          address_line ?? null,
          city ?? null,
          province ?? null,
          postal_code ?? null,
          is_primary !== undefined ? Boolean(is_primary) : null,
          req.params.id,
          req.user!.id,
        ]
      );
    });

    return sendSuccess(res, null, "Alamat berhasil diperbarui");
  } catch (error) {
    console.error("UpdateAddress error:", error);
    return sendError(res, "Gagal memperbarui alamat");
  }
};

export const setPrimaryAddress = async (req: AuthRequest, res: Response) => {
  try {
    await withTransaction(async (conn) => {
      await conn.query("UPDATE user_addresses SET is_primary = FALSE WHERE user_id = ?", [
        req.user!.id,
      ]);
      await conn.query(
        "UPDATE user_addresses SET is_primary = TRUE WHERE id = ? AND user_id = ?",
        [req.params.id, req.user!.id]
      );
    });
    return sendSuccess(res, null, "Alamat utama diperbarui");
  } catch (error) {
    console.error("SetPrimaryAddress error:", error);
    return sendError(res, "Gagal mengatur alamat utama");
  }
};

export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM user_addresses WHERE id = ? AND user_id = ?",
      [req.params.id, req.user!.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Alamat tidak ditemukan", 404);
    }
    return sendSuccess(res, null, "Alamat berhasil dihapus");
  } catch (error) {
    console.error("DeleteAddress error:", error);
    return sendError(res, "Gagal menghapus alamat");
  }
};
