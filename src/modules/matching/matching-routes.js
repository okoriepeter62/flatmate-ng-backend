
import express from "express";
import protect from "../../middlewares/auth-middleware.js";

import {
  listMatches,
  viewMatch,
  viewMatchContact,
} from "./matching-controller.js";

const router = express.Router();

router.use(protect);

router.get("/", listMatches);
router.get("/:matchId", viewMatch);
router.get("/:matchId/contact", viewMatchContact);

export default router;
