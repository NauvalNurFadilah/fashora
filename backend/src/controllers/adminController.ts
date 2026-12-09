import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import db, { withTransaction } from "../config/database";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

export const getAdminDashboard = async (_req: Request, res: Response) => {
  try {
    const [salesRow] = await db.query<RowDataPacket[]>(
      `SELECT
        COALESCE(SUM(CASE WHEN status IN ('processing', 'shipped', 'completed') THEN total_amount ELSE 0 END), 0) AS total_sales,
        COUNT(*) AS total_transactions
       FROM orders`
    );
    const [custRow] = await db.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'"
    );
    const [prodRow] = await db.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total_products FROM products WHERE is_active = TRUE"
    );
    const [bestSellers] = await db.query<RowDataPacket[]>(
      `SELECT id, name, price, discount_price, stock, sold_count, image_url
       FROM products ORDER BY sold_count DESC LIMIT 5`
    );
    const [lowStock] = await db.query<RowDataPacket[]>(
      `SELECT id, name, stock, price, image_url
       FROM products WHERE stock <= 25 ORDER BY stock ASC LIMIT 8`
    );
    const [recentOrders] = await db.query<RowDataPacket[]>(
      `SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at, u.name AS customer_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 8`
    );
    const [dailyChart] = await db.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS label,
        COALESCE(SUM(total_amount), 0) AS revenue,
        COUNT(*) AS orders
       FROM orders
       WHERE status != 'cancelled' AND created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
       ORDER BY label ASC`
    );
    const [monthlyChart] = await db.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS label,
        COALESCE(SUM(total_amount), 0) AS revenue,
        COUNT(*) AS orders
       FROM orders
       WHERE status != 'cancelled'
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY label ASC
       LIMIT 12`
    );

    return sendSuccess(res, {
      metrics: {
        total_sales: salesRow[0]?.total_sales || 0,
        total_transactions: salesRow[0]?.total_transactions || 0,
        total_customers: custRow[0]?.total_customers || 0,
        total_products: prodRow[0]?.total_products || 0,
      },
      best_sellers: bestSellers,
      low_stock: lowStock,
      recent_orders: recentOrders,
      daily_chart: dailyChart,
      monthly_chart: monthlyChart,
    });
  } catch (error) {
    console.error("GetAdminDashboard error:", error);
    return sendError(res, "Gagal memuat dashboard admin");
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    const params: unknown[] = [];
    let where = "";
    if (status && status !== "all") {
      where = "WHERE o.status = ?";
      params.push(status);
    }

    const [orders] = await db.query<RowDataPacket[]>(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email,
        s.tracking_number, s.status AS shipment_status,
        p.transaction_status AS payment_status, p.payment_type
       FROM orders o
       JOIN users u ON o.user_id = u.id
       LEFT JOIN shipments s ON s.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       ${where}
       ORDER BY o.created_at DESC`,
      params
    );

    if (orders.length > 0) {
      const ids = orders.map((o) => o.id);
      const [items] = await db.query<RowDataPacket[]>(
        `SELECT * FROM order_items WHERE order_id IN (${ids.map(() => "?").join(",")})`,
        ids
      );
      for (const ord of orders) {
        ord.items = items.filter((i) => i.order_id === ord.id);
      }
    }

    return sendSuccess(res, orders);
  } catch (error) {
    console.error("AdminGetAllOrders error:", error);
    return sendError(res, "Gagal mengambil data pesanan");
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { status, tracking_number } = req.body;

    const validStatuses = ["unpaid", "processing", "shipped", "completed", "cancelled"];
    if (status && !validStatuses.includes(status)) {
      return sendError(res, "Status pesanan tidak valid", 400);
    }

    const [ordRows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE id = ?",
      [orderId]
    );
    if (ordRows.length === 0) {
      return sendError(res, "Pesanan tidak ditemukan", 404);
    }
    const order = ordRows[0];

    await withTransaction(async (conn) => {
      if (status) {
        await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId]);
      }

      if (tracking_number !== undefined || status === "shipped" || status === "completed") {
        const shipmentStatus =
          status === "completed"
            ? "delivered"
            : status === "shipped"
            ? "in_transit"
            : status === "processing"
            ? "packed"
            : undefined;

        await conn.query(
          `UPDATE shipments SET
            tracking_number = COALESCE(?, tracking_number),
            status = COALESCE(?, status),
            shipped_at = CASE WHEN ? = 'shipped' AND shipped_at IS NULL THEN NOW() ELSE shipped_at END,
            delivered_at = CASE WHEN ? = 'completed' AND delivered_at IS NULL THEN NOW() ELSE delivered_at END
           WHERE order_id = ?`,
          [tracking_number || null, shipmentStatus || null, status || "", status || "", orderId]
        );
      }

      if (status === "shipped") {
        await conn.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES (?, 'shipping', 'Pesanan Sedang Dikirim', ?, ?)`,
          [
            order.user_id,
            `Pesanan ${order.order_number} telah dikirim${tracking_number ? ` dengan resi ${tracking_number}` : ""}.`,
            `/customer/orders/${orderId}`,
          ]
        );
      } else if (status === "processing") {
        await conn.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES (?, 'order', 'Pesanan Sedang Diproses', ?, ?)`,
          [
            order.user_id,
            `Pesanan ${order.order_number} sedang disiapkan oleh tim gudang FASHORA.`,
            `/customer/orders/${orderId}`,
          ]
        );
      } else if (status === "completed") {
        await conn.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES (?, 'completed', 'Pesanan Selesai', ?, ?)`,
          [
            order.user_id,
            `Pesanan ${order.order_number} selesai. Jangan lupa berikan ulasan!`,
            `/customer/orders/${orderId}`,
          ]
        );
      }
    });

    return sendSuccess(res, null, "Status pesanan dan pengiriman diperbarui");
  } catch (error) {
    console.error("UpdateOrderStatus error:", error);
    return sendError(res, "Gagal memperbarui status pesanan");
  }
};

export const getAllPayments = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT p.*, o.status AS order_status, u.name AS customer_name, u.email AS customer_email
       FROM payments p
       JOIN orders o ON p.order_id = o.id
       JOIN users u ON o.user_id = u.id
       ORDER BY p.created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetAllPayments error:", error);
    return sendError(res, "Gagal mengambil data pembayaran");
  }
};

export const verifyPaymentManual = async (req: Request, res: Response) => {
  try {
    const paymentId = Number(req.params.id);
    const { transaction_status = "settlement" } = req.body;

    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM payments WHERE id = ?",
      [paymentId]
    );
    if (rows.length === 0) return sendError(res, "Data pembayaran tidak ditemukan", 404);
    const payment = rows[0];

    await db.query(
      `UPDATE payments SET
        transaction_status = ?,
        paid_at = CASE WHEN ? IN ('settlement', 'capture') THEN NOW() ELSE paid_at END
       WHERE id = ?`,
      [transaction_status, transaction_status, paymentId]
    );

    if (transaction_status === "settlement" || transaction_status === "capture") {
      await db.query("UPDATE orders SET status = 'processing' WHERE id = ? AND status = 'unpaid'", [
        payment.order_id,
      ]);
    }

    return sendSuccess(res, null, "Status pembayaran berhasil diverifikasi");
  } catch (error) {
    console.error("VerifyPaymentManual error:", error);
    return sendError(res, "Gagal memverifikasi pembayaran");
  }
};

export const getCustomers = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        u.id, u.name, u.email, u.phone, u.role, u.gender, u.is_active,
        u.login_count, u.logout_count, u.order_count,
        u.last_login_at, u.last_logout_at, u.created_at,
        COUNT(o.id) AS total_orders,
        COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetCustomers error:", error);
    return sendError(res, "Gagal mengambil data pelanggan");
  }
};

export const getActivityLogs = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT * FROM user_activity_logs ORDER BY created_at DESC LIMIT 100`
    );
    return sendSuccess(res, rows);
  } catch (error) {
    console.error("GetActivityLogs error:", error);
    return sendError(res, "Gagal mengambil log aktivitas akun");
  }
};

export const getCustomerDetail = async (req: Request, res: Response) => {
  try {
    const [users] = await db.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, gender, birth_date, is_active, created_at FROM users WHERE id = ?",
      [req.params.id]
    );
    if (users.length === 0) return sendError(res, "Pelanggan tidak ditemukan", 404);

    const [addresses] = await db.query<RowDataPacket[]>(
      "SELECT * FROM user_addresses WHERE user_id = ?",
      [req.params.id]
    );
    const [orders] = await db.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [req.params.id]
    );

    return sendSuccess(res, {
      customer: users[0],
      addresses,
      orders,
    });
  } catch (error) {
    console.error("GetCustomerDetail error:", error);
    return sendError(res, "Gagal mengambil detail pelanggan");
  }
};

export const getInventoryLogs = async (_req: Request, res: Response) => {
  try {
    const [logs] = await db.query<RowDataPacket[]>(
      `SELECT il.*, p.name AS product_name, u.name AS admin_name
       FROM inventory_logs il
       JOIN products p ON il.product_id = p.id
       LEFT JOIN users u ON il.admin_id = u.id
       ORDER BY il.created_at DESC LIMIT 100`
    );
    return sendSuccess(res, logs);
  } catch (error) {
    console.error("GetInventoryLogs error:", error);
    return sendError(res, "Gagal mengambil riwayat stok");
  }
};

export const adjustInventory = async (req: AuthRequest, res: Response) => {
  try {
    const { product_id, change_amount, reason = "Penyesuaian stok manual" } = req.body;
    const delta = Number(change_amount);
    if (!product_id || !Number.isInteger(delta) || delta === 0) {
      return sendError(res, "Product ID dan jumlah perubahan stok wajib valid", 400);
    }

    await withTransaction(async (conn) => {
      const [rows] = await conn.query<RowDataPacket[]>(
        "SELECT stock FROM products WHERE id = ? FOR UPDATE",
        [product_id]
      );
      if (rows.length === 0) throw new Error("Produk tidak ditemukan");

      const before = Number(rows[0].stock);
      const after = Math.max(0, before + delta);

      await conn.query("UPDATE products SET stock = ? WHERE id = ?", [after, product_id]);
      await conn.query(
        `INSERT INTO inventory_logs (product_id, admin_id, change_amount, stock_before, stock_after, reason)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [product_id, req.user?.id || null, after - before, before, after, reason]
      );
    });

    return sendSuccess(res, null, "Stok berhasil diperbarui");
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Gagal memperbarui stok";
    return sendError(res, msg, 400);
  }
};

export const getReports = async (_req: Request, res: Response) => {
  try {
    const [salesByStatus] = await db.query<RowDataPacket[]>(
      `SELECT status, COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS total
       FROM orders GROUP BY status`
    );
    const [topProducts] = await db.query<RowDataPacket[]>(
      `SELECT p.id, p.name, c.name AS category_name, p.sold_count, p.stock, p.price, p.discount_price,
        (p.sold_count * COALESCE(p.discount_price, p.price)) AS est_revenue
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.sold_count DESC LIMIT 15`
    );
    const [stockReport] = await db.query<RowDataPacket[]>(
      `SELECT p.id, p.name, c.name AS category_name, p.stock, p.sold_count
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.stock ASC`
    );

    return sendSuccess(res, {
      sales_by_status: salesByStatus,
      top_products: topProducts,
      stock_report: stockReport,
    });
  } catch (error) {
    console.error("GetReports error:", error);
    return sendError(res, "Gagal memuat laporan");
  }
};

export const getSettings = async (_req: Request, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM store_settings");
    const settings: Record<string, string> = {};
    for (const r of rows) {
      settings[r.setting_key] = r.setting_value;
    }
    return sendSuccess(res, settings);
  } catch (error) {
    console.error("GetSettings error:", error);
    return sendError(res, "Gagal mengambil pengaturan toko");
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const entries = Object.entries(req.body || {});
    for (const [key, value] of entries) {
      await db.query(
        `INSERT INTO store_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, String(value)]
      );
    }
    return sendSuccess(res, null, "Pengaturan berhasil disimpan");
  } catch (error) {
    console.error("UpdateSettings error:", error);
    return sendError(res, "Gagal menyimpan pengaturan");
  }
};
