import { Router } from "express";
import {
  changePassword,
  getDashboardSummary,
  getProfile,
  updateProfile,
} from "../controllers/userController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate);
router.get("/dashboard", getDashboardSummary);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/password", changePassword);

export default router;
