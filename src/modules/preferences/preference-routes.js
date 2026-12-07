/**
 * Preference Routes
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the accommodation preference API endpoints.
 *
 * POST  /api/preferences
 * GET   /api/preferences/me
 * PATCH /api/preferences/me
 */

import express from "express";

import protect from "../../middlewares/auth-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";

import { createPreferenceValidation, updatePreferenceValidation } from "./preference-validation.js";

import {
  createMyPreferences,
  getMyPreferences,
  updateMyPreferences,
} from "./preference-controller.js";

const router = express.Router();

router.use(protect);

router.post("/", createPreferenceValidation, validateRequest, createMyPreferences);

router.get("/me", getMyPreferences);

router.patch("/me", updatePreferenceValidation, validateRequest, updateMyPreferences);

export default router;
