import { Router } from "express";
import {
  addToCart,
  getCart,
  removeCartItem,
  selectAllCartItems,
  updateCartItem,
} from "../controllers/cartController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate);
router.get("/", getCart);
router.post("/items", addToCart);
router.put("/items/:id", updateCartItem);
router.put("/select-all", selectAllCartItems);
router.delete("/items/:id", removeCartItem);

export default router;
