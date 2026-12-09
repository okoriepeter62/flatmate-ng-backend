/**
 * Profile Controller
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Handles profile requests and connects the routes to the profile service.
 */

import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";

import {
  createProfile,
  getMyProfile as fetchMyProfile,
  updateMyProfile as saveMyProfile,
  getPublicProfile,
  addProfilePhotos,
  deleteProfilePhoto,
} from "./profile-service.js";

/**
 * Create my profile
 * POST /api/profiles
 */
export const createMyProfile = asyncHandler(async (req, res) => {
  const profile = await createProfile(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Profile created successfully.",
    data: profile,
  });
});

/**
 * Get my profile
 * GET /api/profiles/me
 */
export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await fetchMyProfile(req.user.id);

  return sendSuccess(res, {
    message: "Profile retrieved successfully.",
    data: profile,
  });
});

/**
 * Update my profile
 * PATCH /api/profiles/me
 */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await saveMyProfile(req.user.id, req.body);

  return sendSuccess(res, {
    message: "Profile updated successfully.",
    data: profile,
  });
});

/**
 * View another user's profile
 * GET /api/profiles/:userId
 */
export const getUserProfile = asyncHandler(async (req, res) => {
  const profile = await getPublicProfile(req.params.userId);

  return sendSuccess(res, {
    message: "User profile retrieved successfully.",
    data: profile,
  });
});

/**
 * Upload profile photos (maximum 4)
 * POST /api/profiles/me/photos
 */
export const uploadMyProfilePhotos = asyncHandler(async (req, res) => {
  const result = await addProfilePhotos(req.user.id, req.files);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Profile photos uploaded successfully.",
    data: result,
  });
});

/**
 * Delete one of my profile photos
 * DELETE /api/profiles/me/photos/:photoId
 */
export const deleteMyProfilePhoto = asyncHandler(async (req, res) => {
  const result = await deleteProfilePhoto(req.user.id, req.params.photoId);

  return sendSuccess(res, {
    message: "Profile photo deleted successfully.",
    data: result,
  });
});
