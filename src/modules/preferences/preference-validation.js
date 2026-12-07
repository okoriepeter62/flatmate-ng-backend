/**
 * Preference Validation
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Validates accommodation preference requests using Express Validator.
 */

import { body } from "express-validator";

import {
  ACCOMMODATION_TYPES,
  PREFERRED_GENDERS,
  RELIGIONS,
  LIMITS,
} from "../../constants/options.js";
import { isRealDate, todayISO } from "../../utils/date-util.js";
import { field, cityRules } from "../../utils/validation-util.js";

const ageRules = (name) =>
  body(name)
    .optional({ values: "null" })
    .isInt({ min: LIMITS.MIN_USER_AGE, max: LIMITS.MAX_USER_AGE })
    .withMessage(
      `Age must be a whole number between ${LIMITS.MIN_USER_AGE} and ${LIMITS.MAX_USER_AGE}.`,
    )
    .toInt();

const buildPreferenceValidation = (isUpdate) => [
  cityRules("preferredCity", isUpdate, "Preferred city"),

  field("preferredLocations", isUpdate)
    .isArray({ min: 1, max: 10 })
    .withMessage("Please provide between 1 and 10 preferred locations."),

  body("preferredLocations.*")
    .trim()
    .notEmpty()
    .withMessage("Locations cannot be empty.")
    .bail()
    .isLength({ max: 60 })
    .withMessage("Each location must be 60 characters or fewer."),

  field("minBudget", isUpdate)
    .isInt({ min: 0 })
    .withMessage("Minimum budget must be a whole number of Naira (0 or more).")
    .toInt(),

  field("maxBudget", isUpdate)
    .isInt({ min: 1 })
    .withMessage("Maximum budget must be a whole number of Naira (1 or more).")
    .toInt(),

  field("accommodationType", isUpdate)
    .trim()
    .toUpperCase()
    .isIn(ACCOMMODATION_TYPES)
    .withMessage(`Accommodation type must be one of: ${ACCOMMODATION_TYPES.join(", ")}.`),

  field("moveInDate", isUpdate)
    .custom(isRealDate)
    .withMessage("Move-in date must be a valid date in YYYY-MM-DD format.")
    .bail()
    .custom((value) => value >= todayISO())
    .withMessage("Move-in date cannot be in the past."),

  body("moveInFlexibilityDays")
    .optional()
    .isInt({ min: 0, max: 60 })
    .withMessage("Move-in flexibility must be between 0 and 60 days.")
    .toInt(),

  body("preferredGender")
    .optional()
    .trim()
    .toUpperCase()
    .isIn(PREFERRED_GENDERS)
    .withMessage(`Preferred gender must be one of: ${PREFERRED_GENDERS.join(", ")}.`),

  // Age range is applied only when the user specifies it. Send null to clear it.
  ageRules("minAge"),
  ageRules("maxAge"),

  // Religion is optional. null means "no preference".
  body("preferredReligion")
    .optional({ values: "null" })
    .trim()
    .toUpperCase()
    .isIn(RELIGIONS)
    .withMessage(`Preferred religion must be one of: ${RELIGIONS.join(", ")}.`),
];

export const createPreferenceValidation = buildPreferenceValidation(false);
export const updatePreferenceValidation = buildPreferenceValidation(true);
