import { Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import db, { withTransaction } from "../config/database";
import { AuthRequest } from "../types";
import { logUserActivity } from "../utils/activityLogger";
import { sendError, sendSuccess } from "../utils/response";

const COURIER_RATES: Record<string, Record<string, number>> = {
  JNE: { REG: 18000, YES: 32000, OKE: 14000 },
  JNT: { EZ: 17000, EXPRESS: 28000 },
  SICEPAT: { REG: 16000, BEST: 29000 },
  ANTERAJA: { REG: 15000, NEXTDAY: 27000 },
};

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const {
      address_id,
      recipient_name,
      recipient_phone,
      shipping_address,
      courier = "JNE",
      shipping_service = "REG",
      voucher_code,
      payment_method = "Midtrans Snap",
      notes = "",
      direct_items, // optional array [{ product_id, variant_id, size, color, quantity }] for Buy Now
    } = req.body;

    const result = await withTransaction(async (conn) => {
      let resolvedName = recipient_name;
      let resolvedPhone = recipient_phone;
      let resolvedAddress = shipping_address;

      if (address_id) {
        const [addrRows] = await conn.query<RowDataPacket[]>(
          "SELECT * FROM user_addresses WHERE id = ? AND user_id = ?",
          [address_id, userId]
        );
        if (addrRows.length > 0) {
          const addr = addrRows[0];
          resolvedName = addr.recipient_name;
          resolvedPhone = addr.phone;
          resolvedAddress = `${addr.address_line}, ${addr.city}, ${addr.province} ${addr.postal_code}`;
        }
      }

      if (!resolvedName || !resolvedPhone || !resolvedAddress) {
        throw new Error("Informasi penerima dan alamat pengiriman wajib diisi");
      }

      // Gather items from direct_items or selected cart items
      interface ResolvedItem {
        product_id: number;
        variant_id: number | null;
        product_name: string;
        product_image: string | null;
        size: string;
        color: string;
        price: number;
        quantity: number;
        stock: number;
        cart_item_id?: number;
      }

      const items: ResolvedItem[] = [];

      if (Array.isArray(direct_items) && direct_items.length > 0) {
        for (const di of direct_items) {
          const [pRows] = await conn.query<RowDataPacket[]>(
            "SELECT * FROM products WHERE id = ? AND is_active = TRUE FOR UPDATE",
            [di.product_id]
          );
          if (pRows.length === 0) throw new Error("Produk tidak ditemukan");
          const p = pRows[0];
          const qty = Math.max(1, Number(di.quantity) || 1);
          if (p.stock < qty) throw new Error(`Stok ${p.name} tidak mencukupi`);
          items.push({
            product_id: p.id,
            variant_id: di.variant_id || null,
            product_name: p.name,
            product_image: p.image_url,
            size: di.size || "M",
            color: di.color || "Hitam",
            price: Number(p.discount_price || p.price),
            quantity: qty,
            stock: p.stock,
          });
        }
      } else {
        const [cartRows] = await conn.query<RowDataPacket[]>(
          "SELECT id FROM carts WHERE user_id = ?",
          [userId]
        );
        if (cartRows.length === 0) throw new Error("Keranjang Anda masih kosong");

        const [ciRows] = await conn.query<RowDataPacket[]>(
          `SELECT ci.*, p.name AS product_name, p.image_url, p.price, p.discount_price, p.stock
           FROM cart_items ci
           JOIN products p ON ci.product_id = p.id
           WHERE ci.cart_id = ? AND ci.is_selected = TRUE
           FOR UPDATE`,
          [cartRows[0].id]
        );

        if (ciRows.length === 0) {
          throw new Error("Pilih minimal satu produk di keranjang untuk checkout");
        }

        for (const row of ciRows) {
          if (row.stock < row.quantity) {
            throw new Error(`Stok ${row.product_name} tidak mencukupi`);
          }
          items.push({
            product_id: row.product_id,
            variant_id: row.variant_id,
            product_name: row.product_name,
            product_image: row.image_url,
            size: row.size,
            color: row.color,
            price: Number(row.discount_price || row.price),
            quantity: Number(row.quantity),
            stock: Number(row.stock),
            cart_item_id: row.id,
          });
        }
      }

      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const courierRates = COURIER_RATES[String(courier).toUpperCase()] || COURIER_RATES.JNE;
      let shippingCost = courierRates[String(shipping_service).toUpperCase()] ?? 18000;
      if (subtotal >= 500000) shippingCost = 0; // Free shipping promo > 500k

      let discountAmount = 0;
      let appliedVoucherCode: string | null = null;

      if (voucher_code && String(voucher_code).trim()) {
        const code = String(voucher_code).trim().toUpperCase();
        const [vRows] = await conn.query<RowDataPacket[]>(
          `SELECT * FROM vouchers
           WHERE code = ? AND is_active = TRUE AND NOW() BETWEEN start_date AND end_date
           AND used_count < usage_limit FOR UPDATE`,
          [code]
        );
        if (vRows.length === 0) {
          throw new Error("Kode voucher tidak valid atau sudah kedaluwarsa");
        }
        const v = vRows[0];
        if (subtotal < Number(v.min_purchase)) {
          throw new Error(`Minimal belanja untuk voucher ini Rp${Number(v.min_purchase).toLocaleString("id-ID")}`);
        }

        if (v.discount_type === "percentage") {
          discountAmount = Math.round((subtotal * Number(v.discount_value)) / 100);
          if (v.max_discount && discountAmount > Number(v.max_discount)) {
            discountAmount = Number(v.max_discount);
          }
        } else if (v.discount_type === "fixed") {
          discountAmount = Number(v.discount_value);
        } else if (v.discount_type === "free_shipping") {
          discountAmount = Math.min(shippingCost, Number(v.discount_value));
        }
        appliedVoucherCode = code;
        await conn.query("UPDATE vouchers SET used_count = used_count + 1 WHERE id = ?", [v.id]);
      }

      const totalAmount = Math.max(0, subtotal + shippingCost - discountAmount);
      const orderNumber = `FSH-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

      const [orderRes] = await conn.query<ResultSetHeader>(
        `INSERT INTO orders
          (order_number, user_id, address_id, recipient_name, recipient_phone, shipping_address, courier, shipping_service, shipping_cost, voucher_code, discount_amount, subtotal, total_amount, payment_method, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?)`,
        [
          orderNumber,
          userId,
          address_id || null,
          resolvedName,
          resolvedPhone,
          resolvedAddress,
          courier,
          shipping_service,
          shippingCost,
          appliedVoucherCode,
          discountAmount,
          subtotal,
          totalAmount,
          payment_method,
          notes || null,
        ]
      );

      const orderId = orderRes.insertId;

      for (const item of items) {
        await conn.query(
          `INSERT INTO order_items
            (order_id, product_id, variant_id, product_name, product_image, size, color, price, quantity, subtotal)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product_id,
            item.variant_id,
            item.product_name,
            item.product_image,
            item.size,
            item.color,
            item.price,
            item.quantity,
            item.price * item.quantity,
          ]
        );

        const stockAfter = Math.max(0, item.stock - item.quantity);
        await conn.query(
          "UPDATE products SET stock = ?, sold_count = sold_count + ? WHERE id = ?",
          [stockAfter, item.quantity, item.product_id]
        );
        await conn.query(
          `INSERT INTO inventory_logs (product_id, variant_id, change_amount, stock_before, stock_after, reason)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            item.product_id,
            item.variant_id,
            -item.quantity,
            item.stock,
            stockAfter,
            `Pesanan ${orderNumber}`,
          ]
        );
      }

      // Clear selected cart items if ordered from cart
      const cartItemIds = items.map((i) => i.cart_item_id).filter(Boolean);
      if (cartItemIds.length > 0) {
        await conn.query(
          `DELETE FROM cart_items WHERE id IN (${cartItemIds.map(() => "?").join(",")})`,
          cartItemIds
        );
      }

      // Create initial shipment record
      await conn.query(
        `INSERT INTO shipments (order_id, courier, service, status) VALUES (?, ?, ?, 'pending')`,
        [orderId, courier, shipping_service]
      );

      // Notification
      await conn.query(
        `INSERT INTO notifications (user_id, type, title, message, link)
         VALUES (?, 'order', 'Pesanan Berhasil Dibuat', ?, ?)`,
        [
          userId,
          `Pesanan ${orderNumber} senilai Rp${totalAmount.toLocaleString("id-ID")} menunggu pembayaran.`,
          `/customer/orders/${orderId}`,
        ]
      );

      await conn.query(
        "UPDATE users SET order_count = order_count + 1 WHERE id = ?",
        [userId]
      );

      return {
        id: orderId,
        order_number: orderNumber,
        subtotal,
        shipping_cost: shippingCost,
        discount_amount: discountAmount,
        total_amount: totalAmount,
      };
    });

    await logUserActivity({
      userId,
      userName: req.user!.name,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      actionType: "checkout",
      description: `Checkout pesanan ${result.order_number} senilai Rp${result.total_amount.toLocaleString("id-ID")}`,
      req,
    });

    return sendSuccess(res, result, "Pesanan berhasil dibuat", 201);
  } catch (error) {
    console.error("CreateOrder error:", error);
    const msg = error instanceof Error ? error.message : "Gagal membuat pesanan";
    return sendError(res, msg, 400);
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const status = req.query.status as string | undefined;
    const params: unknown[] = [req.user!.id];
    let statusCondition = "";
    if (status && status !== "all") {
      statusCondition = "AND o.status = ?";
      params.push(status);
    }

    const [orders] = await db.query<RowDataPacket[]>(
      `SELECT o.*,
        s.tracking_number, s.status AS shipment_status, s.shipped_at, s.delivered_at,
        p.transaction_status AS payment_status, p.payment_type, p.snap_token, p.redirect_url, p.paid_at
       FROM orders o
       LEFT JOIN shipments s ON s.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.user_id = ? ${statusCondition}
       ORDER BY o.created_at DESC`,
      params
    );

    if (orders.length > 0) {
      const orderIds = orders.map((o) => o.id);
      const [items] = await db.query<RowDataPacket[]>(
        `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => "?").join(",")})`,
        orderIds
      );
      for (const ord of orders) {
        ord.items = items.filter((it) => it.order_id === ord.id);
      }
    }

    return sendSuccess(res, orders);
  } catch (error) {
    console.error("GetMyOrders error:", error);
    return sendError(res, "Gagal mengambil daftar pesanan");
  }
};

export const getOrderDetail = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = req.params.id;
    const isAdmin = req.user!.role === "admin";
    const [orders] = await db.query<RowDataPacket[]>(
      `SELECT o.*,
        u.name AS customer_name, u.email AS customer_email,
        s.tracking_number, s.status AS shipment_status, s.shipped_at, s.delivered_at,
        p.midtrans_order_id, p.transaction_id, p.payment_type, p.transaction_status AS payment_status, p.snap_token, p.redirect_url, p.paid_at
       FROM orders o
       JOIN users u ON o.user_id = u.id
       LEFT JOIN shipments s ON s.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.id = ? ${isAdmin ? "" : "AND o.user_id = ?"}
       LIMIT 1`,
      isAdmin ? [orderId] : [orderId, req.user!.id]
    );

    if (orders.length === 0) {
      return sendError(res, "Pesanan tidak ditemukan", 404);
    }

    const [items] = await db.query<RowDataPacket[]>(
      "SELECT * FROM order_items WHERE order_id = ?",
      [orders[0].id]
    );

    return sendSuccess(res, { ...orders[0], items });
  } catch (error) {
    console.error("GetOrderDetail error:", error);
    return sendError(res, "Gagal mengambil detail pesanan");
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    await withTransaction(async (conn) => {
      const [orders] = await conn.query<RowDataPacket[]>(
        "SELECT * FROM orders WHERE id = ? AND user_id = ? FOR UPDATE",
        [orderId, req.user!.id]
      );
      if (orders.length === 0) throw new Error("Pesanan tidak ditemukan");
      if (orders[0].status !== "unpaid") {
        throw new Error("Hanya pesanan belum dibayar yang dapat dibatalkan");
      }

      await conn.query("UPDATE orders SET status = 'cancelled' WHERE id = ?", [orderId]);
      const [items] = await conn.query<RowDataPacket[]>(
        "SELECT * FROM order_items WHERE order_id = ?",
        [orderId]
      );
      for (const item of items) {
        if (item.product_id) {
          await conn.query(
            "UPDATE products SET stock = stock + ?, sold_count = GREATEST(0, sold_count - ?) WHERE id = ?",
            [item.quantity, item.quantity, item.product_id]
          );
        }
      }
    });
    return sendSuccess(res, null, "Pesanan berhasil dibatalkan");
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Gagal membatalkan pesanan";
    return sendError(res, msg, 400);
  }
};

export const confirmOrderReceived = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const [orders] = await db.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE id = ? AND user_id = ?",
      [orderId, req.user!.id]
    );
    if (orders.length === 0) {
      return sendError(res, "Pesanan tidak ditemukan", 404);
    }
    if (orders[0].status !== "shipped") {
      return sendError(res, "Pesanan belum dalam status dikirim", 400);
    }

    await db.query("UPDATE orders SET status = 'completed' WHERE id = ?", [orderId]);
    await db.query(
      "UPDATE shipments SET status = 'delivered', delivered_at = NOW() WHERE order_id = ?",
      [orderId]
    );
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'completed', 'Pesanan Selesai', ?, ?)`,
      [
        req.user!.id,
        `Terima kasih! Pesanan ${orders[0].order_number} telah selesai. Yuk beri ulasan produk!`,
        `/customer/orders/${orderId}`,
      ]
    );

    return sendSuccess(res, null, "Pesanan dikonfirmasi selesai");
  } catch (error) {
    console.error("ConfirmOrderReceived error:", error);
    return sendError(res, "Gagal mengonfirmasi pesanan");
  }
};
