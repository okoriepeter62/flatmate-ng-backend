/**
 * Accommodation Validation
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Validates accommodation listing requests using Express Validator.
 */

import { body, query } from "express-validator";

import { ACCOMMODATION_TYPES, PREFERRED_GENDERS } from "../../constants/options.js";
import { isRealDate } from "../../utils/date-util.js";
import { field, cityRules, uuidParam } from "../../utils/validation-util.js";

const buildAccommodationValidation = (isUpdate) => [
  field("title", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .bail()
    .isLength({ min: 5, max: 120 })
    .withMessage("Title must be between 5 and 120 characters."),

  field("description", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .bail()
    .isLength({ min: 10, max: 2000 })
    .withMessage("Description must be between 10 and 2000 characters."),

  cityRules("city", isUpdate),

  field("location", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Location is required.")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("Location must be between 2 and 100 characters."),

  field("accommodationType", isUpdate)
    .trim()
    .toUpperCase()
    .isIn(ACCOMMODATION_TYPES)
    .withMessage(`Accommodation type must be one of: ${ACCOMMODATION_TYPES.join(", ")}.`),

  field("totalRent", isUpdate)
    .isInt({ min: 1 })
    .withMessage("Total rent must be a whole number of Naira (1 or more).")
    .toInt(),

  field("rentContribution", isUpdate)
    .isInt({ min: 1 })
    .withMessage("Rent contribution must be a whole number of Naira (1 or more).")
    .toInt(),

  field("availableRooms", isUpdate)
    .isInt({ min: 1, max: 20 })
    .withMessage("Available rooms must be a whole number between 1 and 20.")
    .toInt(),

  field("availableFrom", isUpdate)
    .custom(isRealDate)
    .withMessage("Available-from date must be a valid date in YYYY-MM-DD format."),

  body("genderPreference")
    .optional()
    .trim()
    .toUpperCase()
    .isIn(PREFERRED_GENDERS)
    .withMessage(`Gender preference must be one of: ${PREFERRED_GENDERS.join(", ")}.`),
];

export const createAccommodationValidation = buildAccommodationValidation(false);
export const updateAccommodationValidation = buildAccommodationValidation(true);

// GET /api/accommodations/me?page=1&limit=10
export const paginationValidation = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be between 1 and 50."),
];

export const accommodationIdParamValidation = [uuidParam("id", "accommodation ID")];

export const accommodationImageParamValidation = [
  uuidParam("id", "accommodation ID"),
  uuidParam("imageId", "image ID"),
];
