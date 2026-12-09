/**
 * Accommodation Controller
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Handles accommodation listing requests.
 */

import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";

import {
  createAccommodation,
  getMyAccommodations,
  getAccommodationById,
  updateAccommodation,
  deleteAccommodation,
  addAccommodationImages,
  deleteAccommodationImage,
} from "./accommodation-service.js";

/**
 * Create a listing (Room Haver only)
 * POST /api/accommodations
 */
export const createListing = asyncHandler(async (req, res) => {
  const accommodation = await createAccommodation(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Accommodation created successfully.",
    data: accommodation,
  });
});

/**
 * Get my listings
 * GET /api/accommodations/me
 */
export const getMyListings = asyncHandler(async (req, res) => {
  const result = await getMyAccommodations(req.user.id, req.query);

  return sendSuccess(res, {
    message: "Your accommodation listings retrieved successfully.",
    data: result,
  });
});

/**
 * Get listing details
 * GET /api/accommodations/:id
 */
export const getListing = asyncHandler(async (req, res) => {
  const accommodation = await getAccommodationById(req.params.id);

  return sendSuccess(res, {
    message: "Accommodation retrieved successfully.",
    data: accommodation,
  });
});

/**
 * Update a listing (owner only)
 * PATCH /api/accommodations/:id
 */
export const updateListing = asyncHandler(async (req, res) => {
  const accommodation = await updateAccommodation(req.user.id, req.params.id, req.body);

  return sendSuccess(res, {
    message: "Accommodation updated successfully.",
    data: accommodation,
  });
});

/**
 * Delete a listing (owner only)
 * DELETE /api/accommodations/:id
 */
export const deleteListing = asyncHandler(async (req, res) => {
  await deleteAccommodation(req.user.id, req.params.id);

  return sendSuccess(res, {
    message: "Accommodation deleted successfully.",
    data: null,
  });
});

/**
 * Upload listing images (owner only)
 * POST /api/accommodations/:id/images
 */
export const uploadListingImages = asyncHandler(async (req, res) => {
  const result = await addAccommodationImages(req.user.id, req.params.id, req.files);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Accommodation images added successfully.",
    data: result,
  });
});

/**
 * Delete a listing image (owner only)
 * DELETE /api/accommodations/:id/images/:imageId
 */
export const deleteListingImage = asyncHandler(async (req, res) => {
  await deleteAccommodationImage(req.user.id, req.params.id, req.params.imageId);

  return sendSuccess(res, {
    message: "Accommodation image deleted successfully.",
    data: null,
  });
});
