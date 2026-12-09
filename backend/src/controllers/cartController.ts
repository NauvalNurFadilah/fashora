import { Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../config/database";
import { AuthRequest } from "../types";
import { logUserActivity } from "../utils/activityLogger";
import { sendError, sendSuccess } from "../utils/response";

const getOrCreateCartId = async (userId: number): Promise<number> => {
  const [carts] = await db.query<RowDataPacket[]>(
    "SELECT id FROM carts WHERE user_id = ?",
    [userId]
  );
  if (carts.length > 0) return carts[0].id;
  const [res] = await db.query<ResultSetHeader>(
    "INSERT INTO carts (user_id) VALUES (?)",
    [userId]
  );
  return res.insertId;
};

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const cartId = await getOrCreateCartId(req.user!.id);
    const [items] = await db.query<RowDataPacket[]>(
      `SELECT
        ci.id,
        ci.cart_id,
        ci.product_id,
        ci.variant_id,
        ci.size,
        ci.color,
        ci.quantity,
        ci.is_selected,
        p.name AS product_name,
        p.slug AS product_slug,
        p.price,
        p.discount_price,
        COALESCE(p.discount_price, p.price) AS final_price,
        p.stock AS product_stock,
        p.image_url,
        b.name AS brand_name
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE ci.cart_id = ?
       ORDER BY ci.created_at DESC`,
      [cartId]
    );

    const selectedSubtotal = items
      .filter((i) => i.is_selected)
      .reduce((sum, i) => sum + Number(i.final_price) * Number(i.quantity), 0);

    return sendSuccess(res, {
      cart_id: cartId,
      items,
      selected_subtotal: selectedSubtotal,
      total_items: items.reduce((sum, i) => sum + Number(i.quantity), 0),
    });
  } catch (error) {
    console.error("GetCart error:", error);
    return sendError(res, "Gagal mengambil keranjang");
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const {
      product_id,
      variant_id = null,
      size = "M",
      color = "Hitam",
      quantity = 1,
    } = req.body;

    if (!product_id || Number(quantity) < 1) {
      return sendError(res, "Produk dan jumlah tidak valid", 400);
    }

    const [products] = await db.query<RowDataPacket[]>(
      "SELECT id, name, stock FROM products WHERE id = ? AND is_active = TRUE",
      [product_id]
    );
    if (products.length === 0) {
      return sendError(res, "Produk tidak ditemukan", 404);
    }
    if (products[0].stock < Number(quantity)) {
      return sendError(res, "Stok produk tidak mencukupi", 400);
    }

    const cartId = await getOrCreateCartId(req.user!.id);

    const [existing] = await db.query<RowDataPacket[]>(
      `SELECT id, quantity FROM cart_items
       WHERE cart_id = ? AND product_id = ? AND size = ? AND color = ?`,
      [cartId, product_id, size, color]
    );

    if (existing.length > 0) {
      const nextQty = existing[0].quantity + Number(quantity);
      await db.query(
        "UPDATE cart_items SET quantity = ?, is_selected = TRUE WHERE id = ?",
        [Math.min(nextQty, products[0].stock), existing[0].id]
      );
    } else {
      await db.query(
        `INSERT INTO cart_items (cart_id, product_id, variant_id, size, color, quantity, is_selected)
         VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
        [cartId, product_id, variant_id, size, color, Number(quantity)]
      );
    }

    await logUserActivity({
      userId: req.user!.id,
      userName: req.user!.name,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      actionType: "add_to_cart",
      description: `Menambahkan ${products[0].name} (${size}/${color} x${quantity}) ke keranjang`,
      req,
    });

    return sendSuccess(res, null, "Produk ditambahkan ke keranjang", 201);
  } catch (error) {
    console.error("AddToCart error:", error);
    return sendError(res, "Gagal menambahkan ke keranjang");
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const itemId = Number(req.params.id);
    const { quantity, is_selected } = req.body;
    const cartId = await getOrCreateCartId(req.user!.id);

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT ci.*, p.stock FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.id = ? AND ci.cart_id = ?`,
      [itemId, cartId]
    );
    if (rows.length === 0) {
      return sendError(res, "Item keranjang tidak ditemukan", 404);
    }

    const nextQty =
      quantity !== undefined ? Math.max(1, Math.min(Number(quantity), rows[0].stock)) : rows[0].quantity;
    const nextSelected =
      is_selected !== undefined ? Boolean(is_selected) : Boolean(rows[0].is_selected);

    await db.query(
      "UPDATE cart_items SET quantity = ?, is_selected = ? WHERE id = ?",
      [nextQty, nextSelected, itemId]
    );

    return sendSuccess(res, null, "Keranjang diperbarui");
  } catch (error) {
    console.error("UpdateCartItem error:", error);
    return sendError(res, "Gagal memperbarui item keranjang");
  }
};

export const selectAllCartItems = async (req: AuthRequest, res: Response) => {
  try {
    const { selected } = req.body;
    const cartId = await getOrCreateCartId(req.user!.id);
    await db.query("UPDATE cart_items SET is_selected = ? WHERE cart_id = ?", [
      Boolean(selected),
      cartId,
    ]);
    return sendSuccess(res, null, "Pilihan keranjang diperbarui");
  } catch (error) {
    console.error("SelectAllCartItems error:", error);
    return sendError(res, "Gagal memperbarui pilihan keranjang");
  }
};

export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const cartId = await getOrCreateCartId(req.user!.id);
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM cart_items WHERE id = ? AND cart_id = ?",
      [req.params.id, cartId]
    );
    if (result.affectedRows === 0) {
      return sendError(res, "Item keranjang tidak ditemukan", 404);
    }
    return sendSuccess(res, null, "Item dihapus dari keranjang");
  } catch (error) {
    console.error("RemoveCartItem error:", error);
    return sendError(res, "Gagal menghapus item keranjang");
  }
};
