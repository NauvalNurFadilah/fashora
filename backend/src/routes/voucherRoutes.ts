import { Router } from "express";
import {
  adminGetVouchers,
  createVoucher,
  deleteVoucher,
  getActiveVouchers,
  updateVoucher,
  validateVoucher,
} from "../controllers/voucherController";
import { authenticate, requireAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.get("/active", getActiveVouchers);
router.post("/validate", validateVoucher);
router.get("/", authenticate, requireAdmin, adminGetVouchers);
router.post("/", authenticate, requireAdmin, createVoucher);
router.put("/:id", authenticate, requireAdmin, updateVoucher);
router.delete("/:id", authenticate, requireAdmin, deleteVoucher);

export default router;
