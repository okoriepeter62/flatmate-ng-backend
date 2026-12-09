/**
 * Accommodation Routes
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the accommodation listing API endpoints.
 *
 * POST   /api/accommodations                       (Room Haver)
 * GET    /api/accommodations/me                    (Room Haver)
 * GET    /api/accommodations/:id
 * PATCH  /api/accommodations/:id                   (owner)
 * DELETE /api/accommodations/:id                   (owner)
 * POST   /api/accommodations/:id/images            (owner)
 * DELETE /api/accommodations/:id/images/:imageId   (owner)
 */

import express from "express";

import protect from "../../middlewares/auth-middleware.js";
import authorizeRoles from "../../middlewares/role-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";
import { uploadAccommodationImages } from "../../middlewares/upload-middleware.js";

import {
  createAccommodationValidation,
  updateAccommodationValidation,
  paginationValidation,
  accommodationIdParamValidation,
  accommodationImageParamValidation,
} from "./accommodation-validation.js";

import {
  createListing,
  getMyListings,
  getListing,
  updateListing,
  deleteListing,
  uploadListingImages,
  deleteListingImage,
} from "./accommodation-controller.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("ROOM_HAVER"),
  createAccommodationValidation,
  validateRequest,
  createListing,
);

// "/me" must be declared BEFORE "/:id".
router.get(
  "/me",
  authorizeRoles("ROOM_HAVER"),
  paginationValidation,
  validateRequest,
  getMyListings,
);

router.get("/:id", accommodationIdParamValidation, validateRequest, getListing);

router.patch(
  "/:id",
  authorizeRoles("ROOM_HAVER"),
  accommodationIdParamValidation,
  updateAccommodationValidation,
  validateRequest,
  updateListing,
);

router.delete(
  "/:id",
  authorizeRoles("ROOM_HAVER"),
  accommodationIdParamValidation,
  validateRequest,
  deleteListing,
);

router.post(
  "/:id/images",
  authorizeRoles("ROOM_HAVER"),
  accommodationIdParamValidation,
  validateRequest,
  uploadAccommodationImages,
  uploadListingImages,
);

router.delete(
  "/:id/images/:imageId",
  authorizeRoles("ROOM_HAVER"),
  accommodationImageParamValidation,
  validateRequest,
  deleteListingImage,
);

export default router;
