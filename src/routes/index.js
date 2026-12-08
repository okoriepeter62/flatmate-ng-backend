/**
 * Project: Flatmate NG
 * Developer: Person 1
 * Module: Main API Routes
 * File: index.js
 *
 * Purpose:
 * Centralizes and mounts all API routes.
 *
 * Shared by all developers.
 */

import express from "express";
import mockRoutes from "../mock/mock-routes.js";
import authRoutes from "../modules/auth/auth-routes.js";
import profileRoutes from "../modules/profiles/profile-routes.js";
import preferenceRoutes from "../modules/preferences/preference-routes.js";
import lifestyleRoutes from "../modules/lifestyle/lifestyle-routes.js";
import accommodationRoutes from "../modules/accommodations/accommodation-routes.js";
import verificationRoutes from "../modules/verifications/verification-routes.js";
import interestRoutes from "../modules/interests/interest-routes.js";
import matchingRoutes from "../modules/matching/matching-routes.js";
import recommendationRoutes from "../modules/recommendations/recommendation-routes.js";

const router = express.Router();

/**
 * API Health Check
 * GET /api/health
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Flatmate NG API is running successfully.",
  });
});

/**
 * Real Authentication Routes
 *
 * POST   /api/auth/register
 * POST   /api/auth/login
 * POST   /api/auth/refresh
 * POST   /api/auth/logout
 * GET    /api/auth/me
 * PATCH  /api/auth/select-user-type
 */
router.use("/auth", authRoutes);
router.use("/profiles", profileRoutes);
router.use("/preferences", preferenceRoutes);
router.use("/lifestyle-preferences", lifestyleRoutes);
router.use("/accommodations", accommodationRoutes);
router.use("/verifications", verificationRoutes);
router.use("/interests", interestRoutes);
router.use("/matches", matchingRoutes);
router.use("/recommendations", recommendationRoutes);

/**
 * Temporary Mock API Routes
 *
 * Preserves mock endpoints for modules
 * that are still being developed.
 */
router.use(mockRoutes);

export default router;
