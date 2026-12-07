import express from "express";
import protect from "../../middlewares/auth-middleware.js";
import {
  expressInterest,
  passOnUser,
  getSent,
  getReceived,
} from "./interest-controller.js";

const router = express.Router();

router.use(protect);

router.get("/sent", getSent);
router.get("/received", getReceived);
router.post("/:userId", expressInterest);
router.post("/:userId/pass", passOnUser);

export default router;