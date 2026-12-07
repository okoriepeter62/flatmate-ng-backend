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
<<<<<<< HEAD
import "../models/person4-associations.js";
import person4Routes from "../modules/person4-routes.js";
=======
import interestRoutes from "../modules/interests/interest-routes.js";
import matchingRoutes from "../modules/matching/matching-routes.js";
>>>>>>> origin/dev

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
<<<<<<< HEAD
router.use(person4Routes);
=======
router.use("/interests", interestRoutes);
router.use("/matches", matchingRoutes);
>>>>>>> origin/dev

/**
 * Temporary Mock API Routes
 *
 * Preserves mock endpoints for modules
 * that are still being developed.
 */
router.use(mockRoutes);

export default router;
