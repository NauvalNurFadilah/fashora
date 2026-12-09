import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

const recalculateProductRating = async (productId: number) => {
  await db.query(
    `UPDATE products p
     SET
       rating_avg = COALESCE((SELECT AVG(rating) FROM reviews WHERE product_id = ?), 0),
       review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ?)
     WHERE p.id = ?`,
    [productId, productId, productId]
  );
};

export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT r.*, u.name AS user_name, u.avatar_url AS user_avatar
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.productId]
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetProductReviews error:", error);
    return sendError(res, "Gagal mengambil ulasan produk");
  }
};

export const getMyReviews = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT r.*, p.name AS product_name, p.image_url AS product_image, p.slug AS product_slug
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user!.id]
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetMyReviews error:", error);
    return sendError(res, "Gagal mengambil riwayat ulasan");
  }
};

export const createReview = async (req: AuthRequest, res: Response) => {
  try {
    const { product_id, order_id = null, rating, comment, photo_url = null } = req.body;
    if (!product_id || !rating || Number(rating) < 1 || Number(rating) > 5 || !comment) {
      return sendError(res, "Produk, rating (1-5), dan komentar wajib diisi", 400);
    }

    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO reviews (product_id, user_id, order_id, rating, comment, photo_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [product_id, req.user!.id, order_id, Number(rating), String(comment).trim(), photo_url]
    );

    await recalculateProductRating(Number(product_id));

    return sendSuccess(res, { id: result.insertId }, "Ulasan berhasil dikirim", 201);
  } catch (error) {
    console.error("CreateReview error:", error);
    return sendError(res, "Gagal mengirim ulasan");
  }
};

export const updateReview = async (req: AuthRequest, res: Response) => {
  try {
    const { rating, comment, photo_url } = req.body;
    const [existing] = await db.query<RowDataPacket[]>(
      "SELECT * FROM reviews WHERE id = ? AND user_id = ?",
      [req.params.id, req.user!.id]
    );
    if (existing.length === 0) {
      return sendError(res, "Ulasan tidak ditemukan", 404);
    }

    await db.query(
      `UPDATE reviews SET
        rating = COALESCE(?, rating),
        comment = COALESCE(?, comment),
        photo_url = COALESCE(?, photo_url)
       WHERE id = ?`,
      [rating ?? null, comment ?? null, photo_url ?? null, req.params.id]
    );

    await recalculateProductRating(existing[0].product_id);
    return sendSuccess(res, null, "Ulasan berhasil diperbarui");
  } catch (error) {
    console.error("UpdateReview error:", error);
    return sendError(res, "Gagal memperbarui ulasan");
  }
};

export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const [existing] = await db.query<RowDataPacket[]>(
      "SELECT * FROM reviews WHERE id = ? AND (user_id = ? OR ? = 'admin')",
      [req.params.id, req.user!.id, req.user!.role]
    );
    if (existing.length === 0) {
      return sendError(res, "Ulasan tidak ditemukan", 404);
    }
    await db.query("DELETE FROM reviews WHERE id = ?", [req.params.id]);
    await recalculateProductRating(existing[0].product_id);
    return sendSuccess(res, null, "Ulasan berhasil dihapus");
  } catch (error) {
    console.error("DeleteReview error:", error);
    return sendError(res, "Gagal menghapus ulasan");
  }
};
