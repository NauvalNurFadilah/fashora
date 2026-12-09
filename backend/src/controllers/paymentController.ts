import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import db from "../config/database";
import { env } from "../config/env";
import { snap, verifyMidtransSignature } from "../config/midtrans";
import { AuthRequest } from "../types";
import { logUserActivity } from "../utils/activityLogger";
import { sendError, sendSuccess } from "../utils/response";

export const getQrConfig = (_req: Request, res: Response) => {
  return sendSuccess(res, {
    qr_image_url: env.qrImagePath,
  });
};

export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, amount } = req.body;

    // Support both numeric DB order.id or order_number string
    let orderRow: RowDataPacket | null = null;
    if (orderId) {
      const [rows] = await db.query<RowDataPacket[]>(
        `SELECT o.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
         FROM orders o
         JOIN users u ON o.user_id = u.id
         WHERE o.id = ? OR o.order_number = ?
         LIMIT 1`,
        [orderId, orderId]
      );
      if (rows.length > 0) orderRow = rows[0];
    }

    const grossAmount = orderRow ? Number(orderRow.total_amount) : Number(amount);
    const midtransOrderId = orderRow
      ? `${orderRow.order_number}-${Date.now().toString().slice(-4)}`
      : String(orderId || `FSH-${Date.now()}`);

    if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
      return sendError(res, "Order ID dan nominal pembayaran tidak valid", 400);
    }

    let snapToken = "";
    let redirectUrl = "";
    let isSimulated = false;

    try {
      const transaction = await snap.createTransaction({
        transaction_details: {
          order_id: midtransOrderId,
          gross_amount: Math.round(grossAmount),
        },
        customer_details: orderRow
          ? {
              first_name: orderRow.customer_name,
              email: orderRow.customer_email,
              phone: orderRow.recipient_phone || orderRow.customer_phone || "08123456789",
            }
          : undefined,
      });
      snapToken = transaction.token;
      redirectUrl = transaction.redirect_url;
    } catch (midtransError) {
      console.warn("Midtrans Snap fallback (sandbox offline/key mismatch):", midtransError);
      snapToken = `SIM-SNAP-${Date.now()}`;
      redirectUrl = "";
      isSimulated = true;
    }

    if (orderRow) {
      const [existing] = await db.query<RowDataPacket[]>(
        "SELECT id FROM payments WHERE order_id = ?",
        [orderRow.id]
      );
      if (existing.length > 0) {
        await db.query(
          `UPDATE payments SET midtrans_order_id = ?, snap_token = ?, redirect_url = ?, gross_amount = ?, transaction_status = 'pending'
           WHERE order_id = ?`,
          [midtransOrderId, snapToken, redirectUrl, grossAmount, orderRow.id]
        );
      } else {
        await db.query(
          `INSERT INTO payments (order_id, order_number, midtrans_order_id, snap_token, redirect_url, gross_amount, transaction_status)
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
          [orderRow.id, orderRow.order_number, midtransOrderId, snapToken, redirectUrl, grossAmount]
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: "Transaksi pembayaran siap",
      token: snapToken,
      redirect_url: redirectUrl,
      midtrans_order_id: midtransOrderId,
      is_simulated: isSimulated,
      qr_image_url: env.qrImagePath,
    });
  } catch (error) {
    console.error("CreatePayment error:", error);
    return sendError(res, "Gagal membuat transaksi pembayaran");
  }
};

export const midtransWebhook = async (req: Request, res: Response) => {
  try {
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      payment_type,
      transaction_id,
      fraud_status,
    } = req.body;

    if (signature_key && status_code && gross_amount) {
      const isValid = verifyMidtransSignature(
        order_id,
        status_code,
        gross_amount,
        signature_key
      );
      if (!isValid) {
        return sendError(res, "Signature Midtrans tidak valid", 403);
      }
    }

    const [payRows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM payments WHERE midtrans_order_id = ? OR order_number = ? LIMIT 1",
      [order_id, order_id]
    );
    if (payRows.length === 0) {
      return sendError(res, "Data pembayaran tidak ditemukan", 404);
    }
    const payment = payRows[0];

    let mappedStatus: string = transaction_status || "pending";
    let orderStatus = "unpaid";

    if (
      mappedStatus === "settlement" ||
      (mappedStatus === "capture" && fraud_status !== "challenge")
    ) {
      orderStatus = "processing";
    } else if (["deny", "cancel", "expire"].includes(mappedStatus)) {
      orderStatus = "cancelled";
    }

    await db.query(
      `UPDATE payments SET
        transaction_id = COALESCE(?, transaction_id),
        payment_type = COALESCE(?, payment_type),
        transaction_status = ?,
        raw_response = ?,
        paid_at = CASE WHEN ? IN ('settlement', 'capture') THEN NOW() ELSE paid_at END
       WHERE id = ?`,
      [
        transaction_id || null,
        payment_type || null,
        mappedStatus,
        JSON.stringify(req.body),
        mappedStatus,
        payment.id,
      ]
    );

    if (orderStatus !== "unpaid") {
      await db.query("UPDATE orders SET status = ? WHERE id = ?", [
        orderStatus,
        payment.order_id,
      ]);

      const [ordRows] = await db.query<RowDataPacket[]>(
        "SELECT user_id, order_number FROM orders WHERE id = ?",
        [payment.order_id]
      );
      if (ordRows.length > 0) {
        await db.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES (?, 'payment', ?, ?, ?)`,
          [
            ordRows[0].user_id,
            orderStatus === "processing" ? "Pembayaran Berhasil" : "Pembayaran Dibatalkan",
            `Pembayaran pesanan ${ordRows[0].order_number} berstatus ${mappedStatus}.`,
            `/customer/orders/${payment.order_id}`,
          ]
        );
      }
    }

    return sendSuccess(res, null, "Notifikasi Midtrans diproses");
  } catch (error) {
    console.error("MidtransWebhook error:", error);
    return sendError(res, "Gagal memproses notifikasi Midtrans");
  }
};

export const simulatePaymentSuccess = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, paymentType = "qris" } = req.body;
    const [orders] = await db.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE (id = ? OR order_number = ?) AND (user_id = ? OR ? = 'admin')",
      [orderId, orderId, req.user!.id, req.user!.role]
    );
    if (orders.length === 0) {
      return sendError(res, "Pesanan tidak ditemukan", 404);
    }
    const order = orders[0];

    await db.query("UPDATE orders SET status = 'processing', payment_method = ? WHERE id = ?", [
      paymentType.toUpperCase(),
      order.id,
    ]);

    const [payRows] = await db.query<RowDataPacket[]>(
      "SELECT id FROM payments WHERE order_id = ?",
      [order.id]
    );
    const txId = `TX-${Date.now()}`;
    const rawPayload = JSON.stringify({
      transaction_id: txId,
      order_id: order.order_number,
      payment_type: paymentType,
      transaction_status: "settlement",
      gross_amount: order.total_amount,
      settlement_time: new Date().toISOString(),
      mode: "sandbox_snap",
    });
    if (payRows.length > 0) {
      await db.query(
        `UPDATE payments SET
          transaction_id = ?,
          payment_type = ?,
          transaction_status = 'settlement',
          raw_response = ?,
          paid_at = NOW()
         WHERE order_id = ?`,
        [txId, paymentType, rawPayload, order.id]
      );
    } else {
      await db.query(
        `INSERT INTO payments (order_id, order_number, midtrans_order_id, snap_token, transaction_id, payment_type, transaction_status, gross_amount, raw_response, paid_at)
         VALUES (?, ?, ?, ?, ?, ?, 'settlement', ?, ?, NOW())`,
        [
          order.id,
          order.order_number,
          `${order.order_number}-SIM`,
          `SIM-SNAP-${Date.now()}`,
          txId,
          paymentType,
          order.total_amount,
          rawPayload,
        ]
      );
    }

    await db.query(
      "UPDATE users SET total_spent = total_spent + ? WHERE id = ?",
      [order.total_amount, order.user_id]
    );

    await logUserActivity({
      userId: req.user!.id,
      userName: req.user!.name,
      userEmail: req.user!.email,
      userRole: req.user!.role,
      actionType: "payment",
      description: `Pembayaran pesanan ${order.order_number} sebesar Rp${Number(order.total_amount).toLocaleString("id-ID")} via ${paymentType.toUpperCase()}`,
      req,
    });

    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES (?, 'payment', 'Pembayaran Terkonfirmasi', ?, ?)`,
      [
        order.user_id,
        `Pembayaran pesanan ${order.order_number} via ${paymentType.toUpperCase()} berhasil! Pesanan sedang diproses.`,
        `/customer/orders/${order.id}`,
      ]
    );

    return sendSuccess(res, { transaction_id: txId }, "Pembayaran berhasil dikonfirmasi");
  } catch (error) {
    console.error("SimulatePayment error:", error);
    return sendError(res, "Gagal memproses pembayaran");
  }
};

export const getPaymentByOrder = async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT p.* FROM payments p
       JOIN orders o ON p.order_id = o.id
       WHERE o.id = ? AND (o.user_id = ? OR ? = 'admin')`,
      [req.params.orderId, req.user!.id, req.user!.role]
    );
    return sendSuccess(res, rows[0] || null);
  } catch (error) {
    console.error("GetPaymentByOrder error:", error);
    return sendError(res, "Gagal mengambil status pembayaran");
  }
};
