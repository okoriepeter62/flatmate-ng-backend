/**
 * Verification Validation
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Validates identity/workplace verification submissions.
 *
 * These fields arrive as multipart text, so this validation must run
 * AFTER the upload middleware (see verification-routes.js).
 */

import { body } from "express-validator";

import { VERIFICATION_TYPES, DOCUMENT_TYPES } from "../../constants/options.js";

export const submitVerificationValidation = [
  body("verificationType")
    .trim()
    .toUpperCase()
    .isIn(VERIFICATION_TYPES)
    .withMessage(`Verification type must be one of: ${VERIFICATION_TYPES.join(", ")}.`),

  body("documentType")
    .trim()
    .notEmpty()
    .withMessage("Document type is required.")
    .bail()
    .toUpperCase()
    .custom((value, { req }) => {
      const allowed = DOCUMENT_TYPES[req.body.verificationType] ?? [];

      if (!allowed.includes(value)) {
        throw new Error(
          `Document type for ${req.body.verificationType} must be one of: ${allowed.join(", ")}.`,
        );
      }

      return true;
    }),
];
