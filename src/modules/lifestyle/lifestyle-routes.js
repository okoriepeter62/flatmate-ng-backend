/**
 * Lifestyle Routes
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the lifestyle questionnaire API endpoints.
 *
 * POST  /api/lifestyle-preferences
 * GET   /api/lifestyle-preferences/me
 * PATCH /api/lifestyle-preferences/me
 */

import express from "express";

import protect from "../../middlewares/auth-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";

import { createLifestyleValidation, updateLifestyleValidation } from "./lifestyle-validation.js";

import { createMyLifestyle, getMyLifestyle, updateMyLifestyle } from "./lifestyle-controller.js";

const router = express.Router();

router.use(protect);

router.post("/", createLifestyleValidation, validateRequest, createMyLifestyle);

router.get("/me", getMyLifestyle);

router.patch("/me", updateLifestyleValidation, validateRequest, updateMyLifestyle);

export default router;
