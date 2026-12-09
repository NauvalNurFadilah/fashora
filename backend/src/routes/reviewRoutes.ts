import { Router } from "express";
import {
  createReview,
  deleteReview,
  getMyReviews,
  getProductReviews,
  updateReview,
} from "../controllers/reviewController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.get("/product/:productId", getProductReviews);
router.get("/my", authenticate, getMyReviews);
router.post("/", authenticate, createReview);
router.put("/:id", authenticate, updateReview);
router.delete("/:id", authenticate, deleteReview);

export default router;
