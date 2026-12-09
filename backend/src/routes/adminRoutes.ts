import { Router } from "express";
import {
  adjustInventory,
  getActivityLogs,
  getAdminDashboard,
  getAllOrders,
  getAllPayments,
  getCustomerDetail,
  getCustomers,
  getInventoryLogs,
  getReports,
  getSettings,
  updateOrderStatus,
  updateSettings,
  verifyPaymentManual,
} from "../controllers/adminController";
import { authenticate, requireAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate, requireAdmin);
router.get("/dashboard", getAdminDashboard);
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);
router.get("/payments", getAllPayments);
router.put("/payments/:id/verify", verifyPaymentManual);
router.get("/customers", getCustomers);
router.get("/customers/:id", getCustomerDetail);
router.get("/activity-logs", getActivityLogs);
router.get("/inventory/logs", getInventoryLogs);
router.post("/inventory/adjust", adjustInventory);
router.get("/reports", getReports);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

export default router;
