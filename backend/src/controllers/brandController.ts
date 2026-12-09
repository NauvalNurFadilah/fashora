import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { sendError, sendSuccess, slugify } from "../utils/response";

export const getBrands = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(`
      SELECT b.*, COUNT(p.id) AS product_count
      FROM brands b
      LEFT JOIN products p ON p.brand_id = b.id AND p.is_active = TRUE
      GROUP BY b.id
      ORDER BY b.name ASC
    `);
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetBrands error:", error);
    return sendError(res, "Gagal mengambil data merek");
  }
};

export const createBrand = async (req: Request, res: Response) => {
  try {
    const { name, logo_url, description } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return sendError(res, "Nama merek wajib diisi", 400);
    }
    const slug = `${slugify(name)}-${Date.now().toString().slice(-3)}`;
    const [result] = await db.query<ResultSetHeader>(
      "INSERT INTO brands (name, slug, logo_url, description) VALUES (?, ?, ?, ?)",
      [name.trim(), slug, logo_url || null, description || null]
    );
    return sendSuccess(res, { id: result.insertId, name: name.trim(), slug }, "Brand berhasil ditambahkan", 201);
  } catch (error) {
    console.error("CreateBrand error:", error);
    return sendError(res, "Gagal menambahkan brand");
  }
};

export const updateBrand = async (req: Request, res: Response) => {
  try {
    const { name, logo_url, description } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return sendError(res, "Nama merek wajib diisi", 400);
    }
    const [result] = await db.query<ResultSetHeader>(
      "UPDATE brands SET name = ?, logo_url = ?, description = ? WHERE id = ?",
      [name.trim(), logo_url || null, description || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Brand tidak ditemukan", 404);
    }
    return sendSuccess(res, null, "Brand berhasil diperbarui");
  } catch (error) {
    console.error("UpdateBrand error:", error);
    return sendError(res, "Gagal memperbarui brand");
  }
};

export const deleteBrand = async (req: Request, res: Response) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM brands WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Brand tidak ditemukan", 404);
    }
    return sendSuccess(res, null, "Brand berhasil dihapus");
  } catch (error) {
    console.error("DeleteBrand error:", error);
    return sendError(res, "Gagal menghapus brand");
  }
};
