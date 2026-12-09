import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db, { withTransaction } from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess, slugify } from "../utils/response";

export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      size,
      color,
      gender,
      sort = "newest",
      is_new_arrival,
      is_best_seller,
      is_flash_sale,
      is_trending,
      include_inactive,
      page = "1",
      limit = "12",
    } = req.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (include_inactive !== "true") {
      conditions.push("p.is_active = TRUE");
    }

    if (search && search.trim()) {
      conditions.push("(p.name LIKE ? OR p.description LIKE ? OR b.name LIKE ? OR c.name LIKE ?)");
      const q = `%${search.trim()}%`;
      params.push(q, q, q, q);
    }

    if (category && category !== "all") {
      if (Number.isInteger(Number(category))) {
        conditions.push("p.category_id = ?");
        params.push(Number(category));
      } else {
        conditions.push("(c.slug = ? OR c.name = ?)");
        params.push(category, category);
      }
    }

    if (brand && brand !== "all") {
      if (Number.isInteger(Number(brand))) {
        conditions.push("p.brand_id = ?");
        params.push(Number(brand));
      } else {
        conditions.push("(b.slug = ? OR b.name = ?)");
        params.push(brand, brand);
      }
    }

    if (minPrice && Number.isFinite(Number(minPrice))) {
      conditions.push("COALESCE(p.discount_price, p.price) >= ?");
      params.push(Number(minPrice));
    }

    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      conditions.push("COALESCE(p.discount_price, p.price) <= ?");
      params.push(Number(maxPrice));
    }

    if (gender && gender !== "all") {
      conditions.push("p.gender_tag = ?");
      params.push(gender);
    }

    if (is_new_arrival === "true") conditions.push("p.is_new_arrival = TRUE");
    if (is_best_seller === "true") conditions.push("p.is_best_seller = TRUE");
    if (is_flash_sale === "true") conditions.push("p.is_flash_sale = TRUE");
    if (is_trending === "true") conditions.push("p.is_trending = TRUE");

    if (size && size !== "all") {
      conditions.push(
        "EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.size = ? AND pv.stock > 0)"
      );
      params.push(size);
    }

    if (color && color !== "all") {
      conditions.push(
        "EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.color = ?)"
      );
      params.push(color);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderBy = "p.created_at DESC";
    switch (sort) {
      case "cheapest":
        orderBy = "COALESCE(p.discount_price, p.price) ASC";
        break;
      case "expensive":
        orderBy = "COALESCE(p.discount_price, p.price) DESC";
        break;
      case "bestselling":
        orderBy = "p.sold_count DESC";
        break;
      case "rating":
        orderBy = "p.rating_avg DESC";
        break;
      default:
        orderBy = "p.created_at DESC";
    }

    const [countRows] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug,
        b.name AS brand_name,
        b.slug AS brand_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    // Attach variants summary for quick filtering/display
    if (rows.length > 0) {
      const ids = rows.map((r) => r.id);
      const [variants] = await db.query<RowDataPacket[]>(
        `SELECT * FROM product_variants WHERE product_id IN (${ids.map(() => "?").join(",")})`,
        ids
      );
      for (const product of rows) {
        product.variants = variants.filter((v) => v.product_id === product.id);
      }
    }

    return sendSuccess(res, rows, "Berhasil mengambil produk", 200, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error) {
    console.error("GetProducts error:", error);
    return sendError(res, "Gagal mengambil produk");
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const idOrSlug = req.params.id;
    const isNumeric = /^\d+$/.test(String(idOrSlug));
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        p.*,
        c.name AS category_name,
        c.slug AS category_slug,
        b.name AS brand_name,
        b.slug AS brand_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE ${isNumeric ? "p.id = ?" : "p.slug = ?"}
       LIMIT 1`,
      [idOrSlug]
    );

    if (rows.length === 0) {
      return sendError(res, "Produk tidak ditemukan", 404);
    }

    const product = rows[0];

    const [images] = await db.query<RowDataPacket[]>(
      "SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC",
      [product.id]
    );
    const [variants] = await db.query<RowDataPacket[]>(
      "SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC",
      [product.id]
    );
    const [reviews] = await db.query<RowDataPacket[]>(
      `SELECT r.*, u.name AS user_name, u.avatar_url AS user_avatar
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [product.id]
    );
    const [related] = await db.query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.id != ? AND p.is_active = TRUE AND (p.category_id = ? OR p.gender_tag = ?)
       ORDER BY p.sold_count DESC
       LIMIT 4`,
      [product.id, product.category_id, product.gender_tag]
    );

    return sendSuccess(res, {
      ...product,
      images:
        images.length > 0
          ? images
          : product.image_url
          ? [{ id: 0, product_id: product.id, image_url: product.image_url, is_primary: true }]
          : [],
      variants,
      reviews,
      related,
    });
  } catch (error) {
    console.error("GetProductById error:", error);
    return sendError(res, "Gagal mengambil detail produk");
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      description,
      price,
      discount_price,
      stock,
      image_url,
      category_id,
      brand_id,
      gender_tag = "Unisex",
      is_new_arrival = false,
      is_best_seller = false,
      is_flash_sale = false,
      flash_sale_end = null,
      is_trending = false,
      images = [],
      variants = [],
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return sendError(res, "Nama produk dan harga valid wajib diisi", 400);
    }

    const baseSlug = slugify(name);
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const productId = await withTransaction(async (conn) => {
      const [result] = await conn.query<ResultSetHeader>(
        `INSERT INTO products
          (name, slug, description, price, discount_price, stock, image_url, category_id, brand_id, gender_tag, is_new_arrival, is_best_seller, is_flash_sale, flash_sale_end, is_trending)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name.trim(),
          uniqueSlug,
          description || null,
          Number(price),
          discount_price ? Number(discount_price) : null,
          Number(stock ?? 0),
          image_url || (Array.isArray(images) && images[0]) || null,
          category_id || null,
          brand_id || null,
          gender_tag,
          Boolean(is_new_arrival),
          Boolean(is_best_seller),
          Boolean(is_flash_sale),
          flash_sale_end || null,
          Boolean(is_trending),
        ]
      );

      const newId = result.insertId;

      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const url = typeof images[i] === "string" ? images[i] : images[i]?.image_url;
          if (url) {
            await conn.query(
              "INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES (?, ?, ?, ?)",
              [newId, url, i === 0, i + 1]
            );
          }
        }
      } else if (image_url) {
        await conn.query(
          "INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES (?, ?, TRUE, 1)",
          [newId, image_url]
        );
      }

      if (Array.isArray(variants) && variants.length > 0) {
        for (const v of variants) {
          if (v.size && v.color) {
            await conn.query(
              `INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_adjustment, sku)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                newId,
                v.size,
                v.color,
                v.color_hex || "#171717",
                Number(v.stock ?? 0),
                Number(v.price_adjustment ?? 0),
                v.sku || `FSH-${newId}-${v.size}-${v.color}`.toUpperCase(),
              ]
            );
          }
        }
      }

      await conn.query(
        `INSERT INTO inventory_logs (product_id, admin_id, change_amount, stock_before, stock_after, reason)
         VALUES (?, ?, ?, 0, ?, 'Stok awal produk baru')`,
        [newId, req.user?.id || null, Number(stock ?? 0), Number(stock ?? 0)]
      );

      return newId;
    });

    return sendSuccess(res, { id: productId }, "Produk berhasil ditambahkan", 201);
  } catch (error) {
    console.error("CreateProduct error:", error);
    return sendError(res, "Gagal menambahkan produk");
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.id);
    const {
      name,
      description,
      price,
      discount_price,
      stock,
      image_url,
      category_id,
      brand_id,
      gender_tag,
      is_new_arrival,
      is_best_seller,
      is_flash_sale,
      flash_sale_end,
      is_trending,
      is_active,
      variants,
    } = req.body;

    const [existingRows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM products WHERE id = ?",
      [productId]
    );
    if (existingRows.length === 0) {
      return sendError(res, "Produk tidak ditemukan", 404);
    }
    const existing = existingRows[0];

    await withTransaction(async (conn) => {
      const nextStock = stock !== undefined ? Number(stock) : existing.stock;

      await conn.query(
        `UPDATE products SET
          name = ?,
          description = ?,
          price = ?,
          discount_price = ?,
          stock = ?,
          image_url = ?,
          category_id = ?,
          brand_id = ?,
          gender_tag = ?,
          is_new_arrival = ?,
          is_best_seller = ?,
          is_flash_sale = ?,
          flash_sale_end = ?,
          is_trending = ?,
          is_active = ?
         WHERE id = ?`,
        [
          name !== undefined ? String(name).trim() : existing.name,
          description !== undefined ? description : existing.description,
          price !== undefined ? Number(price) : existing.price,
          discount_price !== undefined
            ? discount_price
              ? Number(discount_price)
              : null
            : existing.discount_price,
          nextStock,
          image_url !== undefined ? image_url : existing.image_url,
          category_id !== undefined ? category_id || null : existing.category_id,
          brand_id !== undefined ? brand_id || null : existing.brand_id,
          gender_tag !== undefined ? gender_tag : existing.gender_tag,
          is_new_arrival !== undefined ? Boolean(is_new_arrival) : existing.is_new_arrival,
          is_best_seller !== undefined ? Boolean(is_best_seller) : existing.is_best_seller,
          is_flash_sale !== undefined ? Boolean(is_flash_sale) : existing.is_flash_sale,
          flash_sale_end !== undefined ? flash_sale_end || null : existing.flash_sale_end,
          is_trending !== undefined ? Boolean(is_trending) : existing.is_trending,
          is_active !== undefined ? Boolean(is_active) : existing.is_active,
          productId,
        ]
      );

      if (stock !== undefined && nextStock !== existing.stock) {
        await conn.query(
          `INSERT INTO inventory_logs (product_id, admin_id, change_amount, stock_before, stock_after, reason)
           VALUES (?, ?, ?, ?, ?, 'Perubahan stok via edit produk')`,
          [
            productId,
            req.user?.id || null,
            nextStock - existing.stock,
            existing.stock,
            nextStock,
          ]
        );
      }

      if (Array.isArray(variants)) {
        await conn.query("DELETE FROM product_variants WHERE product_id = ?", [
          productId,
        ]);
        for (const v of variants) {
          if (v.size && v.color) {
            await conn.query(
              `INSERT INTO product_variants (product_id, size, color, color_hex, stock, price_adjustment, sku)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                productId,
                v.size,
                v.color,
                v.color_hex || "#171717",
                Number(v.stock ?? 0),
                Number(v.price_adjustment ?? 0),
                v.sku || `FSH-${productId}-${v.size}-${v.color}`.toUpperCase(),
              ]
            );
          }
        }
      }
    });

    return sendSuccess(res, null, "Produk berhasil diperbarui");
  } catch (error) {
    console.error("UpdateProduct error:", error);
    return sendError(res, "Gagal memperbarui produk");
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const [result] = await db.query<ResultSetHeader>(
      "DELETE FROM products WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, "Produk tidak ditemukan", 404);
    }

    return sendSuccess(res, null, "Produk berhasil dihapus");
  } catch (error) {
    console.error("DeleteProduct error:", error);
    return sendError(res, "Gagal menghapus produk");
  }
};
