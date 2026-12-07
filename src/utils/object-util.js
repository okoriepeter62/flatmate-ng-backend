/**
 * Object Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Keeps only the fields a user is allowed to change, so extra
 * fields sent in a request body can never reach the database.
 */

import AppError from "./app-error.js";

export const pickFields = (source, allowedFields) =>
  Object.fromEntries(
    Object.entries(source ?? {}).filter(
      ([key, value]) => allowedFields.includes(key) && value !== undefined,
    ),
  );

export const assertHasFields = (data, message = "Please provide at least one field to update.") => {
  if (Object.keys(data).length === 0) {
    throw new AppError(message, 400);
  }
};
