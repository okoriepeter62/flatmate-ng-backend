/**
 * Preference Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Business logic for accommodation preferences.
 */

import AppError from "../../utils/app-error.js";
import { pickFields, assertHasFields } from "../../utils/object-util.js";
import { isUniqueConstraintError } from "../../utils/db-error-util.js";
import { AccommodationPreference } from "../../models/person2-associations.js";

const PREFERENCE_FIELDS = [
  "preferredCity",
  "preferredLocations",
  "minBudget",
  "maxBudget",
  "accommodationType",
  "moveInDate",
  "moveInFlexibilityDays",
  "preferredGender",
  "minAge",
  "maxAge",
  "preferredReligion",
];

const formatPreference = (preference) => ({
  id: preference.id,
  userId: preference.userId,
  preferredCity: preference.preferredCity,
  preferredLocations: preference.preferredLocations,
  minBudget: preference.minBudget,
  maxBudget: preference.maxBudget,
  accommodationType: preference.accommodationType,
  moveInDate: preference.moveInDate,
  moveInFlexibilityDays: preference.moveInFlexibilityDays,
  preferredGender: preference.preferredGender,
  minAge: preference.minAge,
  maxAge: preference.maxAge,
  preferredReligion: preference.preferredReligion,
  createdAt: preference.createdAt,
  updatedAt: preference.updatedAt,
});

// Checks rules that involve two fields at once. During an update the stored values
// are merged in first, because a partial update can still break a range.
const assertRangesAreValid = (values) => {
  if (values.minBudget != null && values.maxBudget != null && values.minBudget > values.maxBudget) {
    throw new AppError("Minimum budget cannot be greater than maximum budget.", 400);
  }

  if (values.minAge != null && values.maxAge != null && values.minAge > values.maxAge) {
    throw new AppError("Minimum age cannot be greater than maximum age.", 400);
  }
};

export const createPreferences = async (userId, data) => {
  const existing = await AccommodationPreference.findOne({ where: { userId } });

  if (existing) {
    throw new AppError(
      "Preferences already exist. Use PATCH /api/preferences/me to update them.",
      409,
    );
  }

  const values = pickFields(data, PREFERENCE_FIELDS);
  assertRangesAreValid(values);

  try {
    const created = await AccommodationPreference.create({ ...values, userId });

    return formatPreference(created);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError("Preferences already exist for this user.", 409);
    }

    throw error;
  }
};

export const getMyPreferences = async (userId) => {
  const preference = await AccommodationPreference.findOne({ where: { userId } });

  if (!preference) {
    throw new AppError("Preferences not found. Please set your preferences first.", 404);
  }

  return formatPreference(preference);
};

export const updateMyPreferences = async (userId, data) => {
  const updates = pickFields(data, PREFERENCE_FIELDS);
  assertHasFields(updates);

  const preference = await AccommodationPreference.findOne({ where: { userId } });

  if (!preference) {
    throw new AppError("Preferences not found. Create them first with POST /api/preferences.", 404);
  }

  assertRangesAreValid({ ...preference.get({ plain: true }), ...updates });

  await preference.update(updates);

  return formatPreference(preference);
};
