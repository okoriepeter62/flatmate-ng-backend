/**
 * Profile Validation
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Validates profile requests using Express Validator.
 */

import { body } from "express-validator";

import { GENDERS, RELIGIONS, LIMITS } from "../../constants/options.js";
import { isRealDate, calculateAge } from "../../utils/date-util.js";
import { field, cityRules, uuidParam } from "../../utils/validation-util.js";

// Accepts 0801..., 234801... and +234801... and stores +234801...
const normalizePhone = (value) => {
  const digits = String(value ?? "").replace(/[\s-]/g, "");

  if (/^0[789]\d{9}$/.test(digits)) return `+234${digits.slice(1)}`;
  if (/^234[789]\d{9}$/.test(digits)) return `+${digits}`;

  return digits;
};

const buildProfileValidation = (isUpdate) => [
  field("fullName", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters."),

  field("dateOfBirth", isUpdate)
    .notEmpty()
    .withMessage("Date of birth is required.")
    .bail()
    .custom(isRealDate)
    .withMessage("Date of birth must be a valid date in YYYY-MM-DD format.")
    .bail()
    .custom((value) => {
      const age = calculateAge(value);

      return age >= LIMITS.MIN_USER_AGE && age <= LIMITS.MAX_USER_AGE;
    })
    .withMessage(
      `You must be between ${LIMITS.MIN_USER_AGE} and ${LIMITS.MAX_USER_AGE} years old.`,
    ),

  field("gender", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Gender is required.")
    .bail()
    .toUpperCase()
    .isIn(GENDERS)
    .withMessage(`Gender must be one of: ${GENDERS.join(", ")}.`),

  // Religion is optional. Send null to clear it.
  body("religion")
    .optional({ values: "null" })
    .trim()
    .toUpperCase()
    .isIn(RELIGIONS)
    .withMessage(`Religion must be one of: ${RELIGIONS.join(", ")}.`),

  body("bio")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: LIMITS.BIO_MAX_LENGTH })
    .withMessage(`Bio cannot exceed ${LIMITS.BIO_MAX_LENGTH} characters.`),

  cityRules("city", isUpdate),

  field("phone", isUpdate)
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .bail()
    .customSanitizer(normalizePhone)
    .matches(/^\+234[789]\d{9}$/)
    .withMessage("Please provide a valid Nigerian phone number, for example +2348012345678."),
];

export const createProfileValidation = buildProfileValidation(false);
export const updateProfileValidation = buildProfileValidation(true);

export const userIdParamValidation = [uuidParam("userId", "user ID")];
export const photoIdParamValidation = [uuidParam("photoId", "photo ID")];
