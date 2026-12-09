import { Router } from "express";
import {
  createAddress,
  deleteAddress,
  getAddresses,
  setPrimaryAddress,
  updateAddress,
} from "../controllers/addressController";
import { authenticate } from "../middlewares/authMiddleware";

const router = Router();

router.use(authenticate);
router.get("/", getAddresses);
router.post("/", createAddress);
router.put("/:id", updateAddress);
router.put("/:id/primary", setPrimaryAddress);
router.delete("/:id", deleteAddress);

export default router;
