/**
 * Verification Routes
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the identity/workplace verification API endpoints.
 *
 * POST /api/verifications      (multipart/form-data)
 * GET  /api/verifications/me
 */

import express from "express";
import rateLimit from "express-rate-limit";

import protect from "../../middlewares/auth-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";
import { uploadVerificationDocument } from "../../middlewares/upload-middleware.js";
import { LIMITS } from "../../constants/options.js";

import { submitVerificationValidation } from "./verification-validation.js";
import { submitMyVerification, getMyVerificationStatus } from "./verification-controller.js";

const router = express.Router();

// Extra limit on this sensitive upload endpoint (contract section 19).
const submissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: LIMITS.VERIFICATION_SUBMISSIONS_PER_HOUR,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `verification:${req.user.id}`,
  message: {
    success: false,
    message: "Too many verification submissions. Please try again later.",
  },
});

router.use(protect);

// Order matters: rate limit, then read the upload, then validate the fields, then run.
router.post(
  "/",
  submissionLimiter,
  uploadVerificationDocument,
  submitVerificationValidation,
  validateRequest,
  submitMyVerification,
);

router.get("/me", getMyVerificationStatus);

export default router;
