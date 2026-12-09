/**
 * Lifestyle Validation
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Validates lifestyle questionnaire requests using Express Validator.
 * Allowed values come from src/constants/options.js.
 */

import { LIFESTYLE_OPTIONS } from "../../constants/options.js";
import { field } from "../../utils/validation-util.js";

const buildLifestyleValidation = (isUpdate) => [
  ...Object.entries(LIFESTYLE_OPTIONS).map(([name, allowedValues]) =>
    field(name, isUpdate)
      .trim()
      .toUpperCase()
      .isIn(allowedValues)
      .withMessage(`${name} must be one of: ${allowedValues.join(", ")}.`),
  ),

  field("paysBillsOnTime", isUpdate)
    .custom((value) => typeof value === "boolean")
    .withMessage("paysBillsOnTime must be true or false."),
];

export const createLifestyleValidation = buildLifestyleValidation(false);
export const updateLifestyleValidation = buildLifestyleValidation(true);
