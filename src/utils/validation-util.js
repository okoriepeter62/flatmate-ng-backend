/**
 * Validation Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Small helpers shared by the Person 2 validation files
 * (Express Validator).
 */

import { body, param } from "express-validator";

import { ALLOWED_CITIES } from "../constants/options.js";

// Starts a validation chain. For updates (PATCH) every field is optional.
export const field = (name, isUpdate) => (isUpdate ? body(name).optional() : body(name));

// Fixes the casing of a city, for example "lagos" becomes "Lagos".
export const normalizeCity = (value) => {
  const text = String(value ?? "").trim();

  return ALLOWED_CITIES.find((city) => city.toLowerCase() === text.toLowerCase()) ?? text;
};

export const cityRules = (name, isUpdate, label = "City") =>
  field(name, isUpdate)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .bail()
    .customSanitizer(normalizeCity)
    .isIn(ALLOWED_CITIES)
    .withMessage(`FlatMate NG is currently available in: ${ALLOWED_CITIES.join(", ")}.`);

// Rejects IDs that are not valid UUIDs, so a bad ID gives a clear 400
// instead of a database error.
export const uuidParam = (name, label) => param(name).isUUID().withMessage(`Invalid ${label}.`);
