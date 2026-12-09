/**
 * Verification Controller
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Handles identity/workplace verification submissions and status requests.
 */

import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";

import { submitVerification, getMyVerifications } from "./verification-service.js";

/**
 * Submit a verification document
 * POST /api/verifications   (multipart/form-data)
 */
export const submitMyVerification = asyncHandler(async (req, res) => {
  const verification = await submitVerification(req.user.id, req.body, req.file);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Verification submitted successfully. Awaiting admin review.",
    data: verification,
  });
});

/**
 * Get my verification status
 * GET /api/verifications/me
 */
export const getMyVerificationStatus = asyncHandler(async (req, res) => {
  const result = await getMyVerifications(req.user.id);

  return sendSuccess(res, {
    message: "Your verification records retrieved successfully.",
    data: result,
  });
});
