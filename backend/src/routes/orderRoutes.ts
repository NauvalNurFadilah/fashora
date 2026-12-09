import { Router } from "express";
import {
  cancelOrder,
  confirmOrderReceived,
  createOrder,
  getMyOrders,
  getOrderDetail,
} from "../controllers/orderController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate);
router.post("/", createOrder);
router.get("/my", getMyOrders);
router.get("/:id", getOrderDetail);
router.put("/:id/cancel", cancelOrder);
router.put("/:id/complete", confirmOrderReceived);

export default router;
