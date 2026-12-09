import { Router } from "express";
import {
  createPayment,
  getPaymentByOrder,
  getQrConfig,
  midtransWebhook,
  simulatePaymentSuccess,
} from "../controllers/paymentController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.get("/qr", getQrConfig);
router.post("/create", authenticate, createPayment);
router.post("/simulate", authenticate, simulatePaymentSuccess);
router.post("/webhook", midtransWebhook);
router.get("/order/:orderId", authenticate, getPaymentByOrder);

export default router;
