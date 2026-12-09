import { Router } from "express";
import addressRoutes from "./addressRoutes";
import adminRoutes from "./adminRoutes";
import authRoutes from "./authRoutes";
import brandRoutes from "./brandRoutes";
import cartRoutes from "./cartRoutes";
import categoryRoutes from "./categoryRoutes";
import homeRoutes from "./homeRoutes";
import notificationRoutes from "./notificationRoutes";
import orderRoutes from "./orderRoutes";
import paymentRoutes from "./paymentRoutes";
import productRoutes from "./productRoutes";
import reviewRoutes from "./reviewRoutes";
import uploadRoutes from "./uploadRoutes";
import userRoutes from "./userRoutes";
import voucherRoutes from "./voucherRoutes";
import wishlistRoutes from "./wishlistRoutes";

const router = Router();

router.use("/home", homeRoutes);
router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/brands", brandRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/addresses", addressRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/reviews", reviewRoutes);
router.use("/vouchers", voucherRoutes);
router.use("/notifications", notificationRoutes);
router.use("/user", userRoutes);
router.use("/admin", adminRoutes);
router.use("/upload", uploadRoutes);

export default router;
