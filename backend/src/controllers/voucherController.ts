import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { sendError, sendSuccess } from "../utils/response";

export const getActiveVouchers = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, code, title, discount_type, discount_value, min_purchase, max_discount, end_date
       FROM vouchers
       WHERE is_active = TRUE AND NOW() BETWEEN start_date AND end_date AND used_count < usage_limit
       ORDER BY created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetActiveVouchers error:", error);
    return sendError(res, "Gagal mengambil daftar voucher");
  }
};

export const validateVoucher = async (req: Request, res: Response) => {
  try {
    const { code, subtotal = 0, shipping_cost = 0 } = req.body;
    if (!code) {
      return sendError(res, "Kode voucher wajib diisi", 400);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT * FROM vouchers
       WHERE code = ? AND is_active = TRUE AND NOW() BETWEEN start_date AND end_date AND used_count < usage_limit`,
      [String(code).trim().toUpperCase()]
    );

    if (rows.length === 0) {
      return sendError(res, "Voucher tidak ditemukan atau sudah berakhir", 404);
    }

    const v = rows[0];
    if (Number(subtotal) < Number(v.min_purchase)) {
      return sendError(
        res,
        `Minimum belanja Rp${Number(v.min_purchase).toLocaleString("id-ID")}`,
        400
      );
    }

    let discountAmount = 0;
    if (v.discount_type === "percentage") {
      discountAmount = Math.round((Number(subtotal) * Number(v.discount_value)) / 100);
      if (v.max_discount && discountAmount > Number(v.max_discount)) {
        discountAmount = Number(v.max_discount);
      }
    } else if (v.discount_type === "fixed") {
      discountAmount = Number(v.discount_value);
    } else if (v.discount_type === "free_shipping") {
      discountAmount = Math.min(Number(shipping_cost) || Number(v.discount_value), Number(v.discount_value));
    }

    return sendSuccess(res, {
      voucher: v,
      discount_amount: discountAmount,
    }, "Voucher berhasil diterapkan");
  } catch (error) {
    console.error("ValidateVoucher error:", error);
    return sendError(res, "Gagal memvalidasi voucher");
  }
};

export const adminGetVouchers = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM vouchers ORDER BY created_at DESC"
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("AdminGetVouchers error:", error);
    return sendError(res, "Gagal mengambil voucher");
  }
};

export const createVoucher = async (req: Request, res: Response) => {
  try {
    const {
      code,
      title,
      discount_type = "percentage",
      discount_value,
      min_purchase = 0,
      max_discount = null,
      usage_limit = 100,
      start_date,
      end_date,
      is_active = true,
    } = req.body;

    if (!code || !title || !discount_value || !start_date || !end_date) {
      return sendError(res, "Data voucher belum lengkap", 400);
    }

    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO vouchers
        (code, title, discount_type, discount_value, min_purchase, max_discount, usage_limit, start_date, end_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(code).trim().toUpperCase(),
        title,
        discount_type,
        Number(discount_value),
        Number(min_purchase),
        max_discount ? Number(max_discount) : null,
        Number(usage_limit),
        start_date,
        end_date,
        Boolean(is_active),
      ]
    );

    return sendSuccess(res, { id: result.insertId }, "Voucher berhasil dibuat", 201);
  } catch (error) {
    console.error("CreateVoucher error:", error);
    return sendError(res, "Gagal membuat voucher (pastikan kode unik)");
  }
};

export const updateVoucher = async (req: Request, res: Response) => {
  try {
    const {
      code,
      title,
      discount_type,
      discount_value,
      min_purchase,
      max_discount,
      usage_limit,
      start_date,
      end_date,
      is_active,
    } = req.body;

    await db.query(
      `UPDATE vouchers SET
        code = COALESCE(?, code),
        title = COALESCE(?, title),
        discount_type = COALESCE(?, discount_type),
        discount_value = COALESCE(?, discount_value),
        min_purchase = COALESCE(?, min_purchase),
        max_discount = COALESCE(?, max_discount),
        usage_limit = COALESCE(?, usage_limit),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        code ? String(code).trim().toUpperCase() : null,
        title ?? null,
        discount_type ?? null,
        discount_value ?? null,
        min_purchase ?? null,
        max_discount ?? null,
        usage_limit ?? null,
        start_date ?? null,
        end_date ?? null,
        is_active !== undefined ? Boolean(is_active) : null,
        req.params.id,
      ]
    );

    return sendSuccess(res, null, "Voucher berhasil diperbarui");
  } catch (error) {
    console.error("UpdateVoucher error:", error);
    return sendError(res, "Gagal memperbarui voucher");
  }
};

export const deleteVoucher = async (req: Request, res: Response) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM vouchers WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Voucher tidak ditemukan", 404);
    }
    return sendSuccess(res, null, "Voucher berhasil dihapus");
  } catch (error) {
    console.error("DeleteVoucher error:", error);
    return sendError(res, "Gagal menghapus voucher");
  }
};
