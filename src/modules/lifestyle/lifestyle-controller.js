/**
 * Lifestyle Controller
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Handles lifestyle questionnaire requests.
 */

import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";

import {
  createLifestyle,
  getMyLifestyle as fetchMyLifestyle,
  updateMyLifestyle as saveMyLifestyle,
} from "./lifestyle-service.js";

/**
 * Create my lifestyle preferences
 * POST /api/lifestyle-preferences
 */
export const createMyLifestyle = asyncHandler(async (req, res) => {
  const lifestyle = await createLifestyle(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Lifestyle preferences created successfully.",
    data: lifestyle,
  });
});

/**
 * Get my lifestyle preferences
 * GET /api/lifestyle-preferences/me
 */
export const getMyLifestyle = asyncHandler(async (req, res) => {
  const lifestyle = await fetchMyLifestyle(req.user.id);

  return sendSuccess(res, {
    message: "Lifestyle preferences retrieved successfully.",
    data: lifestyle,
  });
});

/**
 * Update my lifestyle preferences
 * PATCH /api/lifestyle-preferences/me
 */
export const updateMyLifestyle = asyncHandler(async (req, res) => {
  const lifestyle = await saveMyLifestyle(req.user.id, req.body);

  return sendSuccess(res, {
    message: "Lifestyle preferences updated successfully.",
    data: lifestyle,
  });
});
