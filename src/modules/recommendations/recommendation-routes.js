
import express from "express";
import protect from "../../middlewares/auth-middleware.js";
import { listRecommendations } from "./recommendation-controller.js";

const router = express.Router();

router.use(protect);

router.get("/", listRecommendations);

export default router;
