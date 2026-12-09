import { Router } from "express";
import { uploadSingleImage } from "../controllers/uploadController";
import { authenticate } from "../middlewares/authMiddleware";
import { uploadImage } from "../utils/upload";

const router = Router();

router.post("/image", authenticate, uploadImage.single("image"), uploadSingleImage);

export default router;
