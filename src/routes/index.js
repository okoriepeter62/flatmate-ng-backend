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

// Person 2 routes
import profileRoutes from "../modules/profiles/profile-routes.js";
import preferenceRoutes from "../modules/preferences/preference-routes.js";
import lifestyleRoutes from "../modules/lifestyle/lifestyle-routes.js";
import accommodationRoutes from "../modules/accommodations/accommodation-routes.js";
import verificationRoutes from "../modules/verifications/verification-routes.js";

// Person 3 routes
import interestRoutes from "../modules/interests/interest-routes.js";
import matchingRoutes from "../modules/matching/matching-routes.js";
import recommendationRoutes from "../modules/recommendations/recommendation-routes.js";

// Person 4 routes
import "../models/person4-associations.js";
import person4Routes from "../modules/person4-routes.js";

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
 */
router.use("/auth", authRoutes);

/**
 * Person 2 Routes
 */
router.use("/profiles", profileRoutes);
router.use("/preferences", preferenceRoutes);
router.use("/lifestyle-preferences", lifestyleRoutes);
router.use("/accommodations", accommodationRoutes);
router.use("/verifications", verificationRoutes);

/**
 * Person 3 Routes
 */
router.use("/interests", interestRoutes);
router.use("/matches", matchingRoutes);
router.use("/recommendations", recommendationRoutes);

/**
 * Person 4 Routes
 */
router.use(person4Routes);

/**
 * Temporary Mock API Routes
 *
 * Preserves mock endpoints for modules
 * that are still being developed.
 */
router.use(mockRoutes);

export default router;
