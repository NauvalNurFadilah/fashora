import { Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

const getOrCreateWishlistId = async (userId: number): Promise<number> => {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id FROM wishlists WHERE user_id = ?",
    [userId]
  );
  if (rows.length > 0) return rows[0].id;
  const [res] = await db.query<ResultSetHeader>(
    "INSERT INTO wishlists (user_id) VALUES (?)",
    [userId]
  );
  return res.insertId;
};

export const getWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const wishlistId = await getOrCreateWishlistId(req.user!.id);
    const [items] = await db.query<RowDataPacket[]>(
      `SELECT
        wi.id AS wishlist_item_id,
        wi.created_at AS added_at,
        p.*,
        c.name AS category_name,
        b.name AS brand_name
       FROM wishlist_items wi
       JOIN products p ON wi.product_id = p.id
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE wi.wishlist_id = ?
       ORDER BY wi.created_at DESC`,
      [wishlistId]
    );
    return sendSuccess(res, items);
  } catch (error) {
    console.error("GetWishlist error:", error);
    return sendError(res, "Gagal mengambil wishlist");
  }
};

export const addToWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const { product_id } = req.body;
    if (!product_id) {
      return sendError(res, "Product ID wajib diisi", 400);
    }

    const wishlistId = await getOrCreateWishlistId(req.user!.id);
    await db.query(
      "INSERT IGNORE INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)",
      [wishlistId, product_id]
    );

    return sendSuccess(res, null, "Produk ditambahkan ke wishlist", 201);
  } catch (error) {
    console.error("AddToWishlist error:", error);
    return sendError(res, "Gagal menambahkan ke wishlist");
  }
};

export const removeFromWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const wishlistId = await getOrCreateWishlistId(req.user!.id);
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?",
      [wishlistId, req.params.productId]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Produk tidak ada di wishlist", 404);
    }
    return sendSuccess(res, null, "Produk dihapus dari wishlist");
  } catch (error) {
    console.error("RemoveFromWishlist error:", error);
    return sendError(res, "Gagal menghapus dari wishlist");
  }
};

export const moveWishlistToCart = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.productId);
    const { size = "M", color = "Hitam" } = req.body || {};

    const [products] = await db.query<RowDataPacket[]>(
      "SELECT id, stock FROM products WHERE id = ? AND is_active = TRUE",
      [productId]
    );
    if (products.length === 0) {
      return sendError(res, "Produk tidak ditemukan", 404);
    }
    if (products[0].stock < 1) {
      return sendError(res, "Stok produk sedang habis", 400);
    }

    const [carts] = await db.query<RowDataPacket[]>(
      "SELECT id FROM carts WHERE user_id = ?",
      [req.user!.id]
    );
    let cartId: number;
    if (carts.length > 0) {
      cartId = carts[0].id;
    } else {
      const [cRes] = await db.query<ResultSetHeader>(
        "INSERT INTO carts (user_id) VALUES (?)",
        [req.user!.id]
      );
      cartId = cRes.insertId;
    }

    const [existing] = await db.query<RowDataPacket[]>(
      "SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? AND size = ? AND color = ?",
      [cartId, productId, size, color]
    );
    if (existing.length > 0) {
      await db.query("UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?", [
        existing[0].id,
      ]);
    } else {
      await db.query(
        "INSERT INTO cart_items (cart_id, product_id, size, color, quantity) VALUES (?, ?, ?, ?, 1)",
        [cartId, productId, size, color]
      );
    }

    const wishlistId = await getOrCreateWishlistId(req.user!.id);
    await db.query(
      "DELETE FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?",
      [wishlistId, productId]
    );

    return sendSuccess(res, null, "Produk dipindahkan ke keranjang");
  } catch (error) {
    console.error("MoveWishlistToCart error:", error);
    return sendError(res, "Gagal memindahkan ke keranjang");
  }
};
