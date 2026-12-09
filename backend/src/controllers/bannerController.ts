import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import db from "../config/database";
import { sendError, sendSuccess } from "../utils/response";

export const getHomeContent = async (_req: Request, res: Response) => {
  try {
    const [banners] = await db.query<RowDataPacket[]>(
      "SELECT * FROM banners WHERE is_active = TRUE ORDER BY id ASC"
    );
    const [categories] = await db.query<RowDataPacket[]>(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
       GROUP BY c.id
       ORDER BY c.id ASC
       LIMIT 10`
    );
    const [newArrivals] = await db.query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.is_active = TRUE AND p.is_new_arrival = TRUE
       ORDER BY p.created_at DESC LIMIT 8`
    );
    const [bestSellers] = await db.query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.is_active = TRUE
       ORDER BY p.sold_count DESC LIMIT 8`
    );
    const [flashSale] = await db.query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.is_active = TRUE AND p.is_flash_sale = TRUE
       ORDER BY p.created_at DESC LIMIT 8`
    );
    const [trending] = await db.query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.is_active = TRUE AND p.is_trending = TRUE
       ORDER BY p.rating_avg DESC LIMIT 8`
    );
    const [vouchers] = await db.query<RowDataPacket[]>(
      `SELECT id, code, title, discount_type, discount_value, min_purchase, end_date
       FROM vouchers
       WHERE is_active = TRUE AND NOW() BETWEEN start_date AND end_date
       ORDER BY id ASC LIMIT 3`
    );

    return sendSuccess(res, {
      banners,
      categories,
      new_arrivals: newArrivals,
      best_sellers: bestSellers,
      flash_sale: flashSale,
      trending,
      vouchers,
    });
  } catch (error) {
    console.error("GetHomeContent error:", error);
    return sendError(res, "Gagal memuat konten beranda");
  }
};

export const subscribeNewsletter = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return sendError(res, "Format email tidak valid", 400);
    }
    await db.query(
      "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
      [email.trim().toLowerCase()]
    );
    return sendSuccess(res, null, "Terima kasih telah berlangganan newsletter FASHORA!", 201);
  } catch (error) {
    console.error("SubscribeNewsletter error:", error);
    return sendError(res, "Gagal mendaftarkan newsletter");
  }
};
