import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  moveWishlistToCart,
  removeFromWishlist,
} from "../controllers/wishlistController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate);
router.get("/", getWishlist);
router.post("/", addToWishlist);
router.delete("/:productId", removeFromWishlist);
router.post("/:productId/move-to-cart", moveWishlistToCart);

export default router;
