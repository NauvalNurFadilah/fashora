import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { sendError, sendSuccess, slugify } from "../utils/response";

export const getCategories = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(`
      SELECT
        c.*,
        COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetCategories error:", error);
    return sendError(res, "Gagal mengambil kategori");
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, image_url, description, parent_id } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return sendError(res, "Nama kategori wajib diisi", 400);
    }

    const slug = `${slugify(name)}-${Date.now().toString().slice(-3)}`;
    const [result] = await db.query<ResultSetHeader>(
      "INSERT INTO categories (name, slug, parent_id, image_url, description) VALUES (?, ?, ?, ?, ?)",
      [name.trim(), slug, parent_id || null, image_url || null, description || null]
    );

    return sendSuccess(
      res,
      { id: result.insertId, name: name.trim(), slug },
      "Kategori berhasil ditambahkan",
      201
    );
  } catch (error) {
    console.error("CreateCategory error:", error);
    return sendError(res, "Gagal menambahkan kategori");
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { name, image_url, description, parent_id } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return sendError(res, "Nama kategori wajib diisi", 400);
    }

    const [result] = await db.query<ResultSetHeader>(
      "UPDATE categories SET name = ?, image_url = ?, description = ?, parent_id = ? WHERE id = ?",
      [name.trim(), image_url || null, description || null, parent_id || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, "Kategori tidak ditemukan", 404);
    }

    return sendSuccess(res, null, "Kategori berhasil diperbarui");
  } catch (error) {
    console.error("UpdateCategory error:", error);
    return sendError(res, "Gagal memperbarui kategori");
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM categories WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, "Kategori tidak ditemukan", 404);
    }

    return sendSuccess(res, null, "Kategori berhasil dihapus");
  } catch (error) {
    console.error("DeleteCategory error:", error);
    return sendError(res, "Kategori gagal dihapus. Periksa apakah masih digunakan produk.");
  }
};
