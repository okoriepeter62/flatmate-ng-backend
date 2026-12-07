/**
 * Preference Controller
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Handles accommodation preference requests.
 */

import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";

import {
  createPreferences,
  getMyPreferences as fetchMyPreferences,
  updateMyPreferences as saveMyPreferences,
} from "./preference-service.js";

/**
 * Create my accommodation preferences
 * POST /api/preferences
 */
export const createMyPreferences = asyncHandler(async (req, res) => {
  const preferences = await createPreferences(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Preferences created successfully.",
    data: preferences,
  });
});

/**
 * Get my accommodation preferences
 * GET /api/preferences/me
 */
export const getMyPreferences = asyncHandler(async (req, res) => {
  const preferences = await fetchMyPreferences(req.user.id);

  return sendSuccess(res, {
    message: "Preferences retrieved successfully.",
    data: preferences,
  });
});

/**
 * Update my accommodation preferences
 * PATCH /api/preferences/me
 */
export const updateMyPreferences = asyncHandler(async (req, res) => {
  const preferences = await saveMyPreferences(req.user.id, req.body);

  return sendSuccess(res, {
    message: "Preferences updated successfully.",
    data: preferences,
  });
});
