/**
 * Profile Routes
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the profile API endpoints.
 *
 * POST   /api/profiles
 * GET    /api/profiles/me
 * PATCH  /api/profiles/me
 * POST   /api/profiles/me/photos
 * DELETE /api/profiles/me/photos/:photoId
 * GET    /api/profiles/:userId
 */

import express from "express";

import protect from "../../middlewares/auth-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";
import { uploadProfilePhotos } from "../../middlewares/upload-middleware.js";

import {
  createProfileValidation,
  updateProfileValidation,
  userIdParamValidation,
  photoIdParamValidation,
} from "./profile-validation.js";

import {
  createMyProfile,
  getMyProfile,
  updateMyProfile,
  getUserProfile,
  uploadMyProfilePhotos,
  deleteMyProfilePhoto,
} from "./profile-controller.js";

const router = express.Router();

// Every profile route needs a logged-in user.
router.use(protect);

router.post("/", createProfileValidation, validateRequest, createMyProfile);

router.get("/me", getMyProfile);

router.patch("/me", updateProfileValidation, validateRequest, updateMyProfile);

router.post("/me/photos", uploadProfilePhotos, uploadMyProfilePhotos);

router.delete("/me/photos/:photoId", photoIdParamValidation, validateRequest, deleteMyProfilePhoto);

// Keep this LAST, otherwise "/me" would be treated as a user ID.
router.get("/:userId", userIdParamValidation, validateRequest, getUserProfile);

export default router;
