import { Router } from "express";
import {
  createBrand,
  deleteBrand,
  getBrands,
  updateBrand,
} from "../controllers/brandController";
import { authenticate, requireAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.get("/", getBrands);
router.post("/", authenticate, requireAdmin, createBrand);
router.put("/:id", authenticate, requireAdmin, updateBrand);
router.delete("/:id", authenticate, requireAdmin, deleteBrand);

export default router;
