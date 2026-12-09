import { Router } from "express";
import { getHomeContent, subscribeNewsletter } from "../controllers/bannerController";

const router = Router();

router.get("/", getHomeContent);
router.post("/newsletter", subscribeNewsletter);

export default router;
