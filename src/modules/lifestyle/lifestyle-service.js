/**
 * Lifestyle Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Business logic for the lifestyle questionnaire.
 */

import AppError from "../../utils/app-error.js";
import { pickFields, assertHasFields } from "../../utils/object-util.js";
import { isUniqueConstraintError } from "../../utils/db-error-util.js";
import { LIFESTYLE_OPTIONS } from "../../constants/options.js";
import { LifestylePreference } from "../../models/person2-associations.js";

const LIFESTYLE_FIELDS = [...Object.keys(LIFESTYLE_OPTIONS), "paysBillsOnTime"];

const formatLifestyle = (lifestyle) => ({
  id: lifestyle.id,
  userId: lifestyle.userId,
  cleanliness: lifestyle.cleanliness,
  noiseTolerance: lifestyle.noiseTolerance,
  visitors: lifestyle.visitors,
  smoking: lifestyle.smoking,
  pets: lifestyle.pets,
  paysBillsOnTime: lifestyle.paysBillsOnTime,
  privacyPreference: lifestyle.privacyPreference,
  cookingHabits: lifestyle.cookingHabits,
  kitchenHabits: lifestyle.kitchenHabits,
  workSchedule: lifestyle.workSchedule,
  sleepTime: lifestyle.sleepTime,
  createdAt: lifestyle.createdAt,
  updatedAt: lifestyle.updatedAt,
});

export const createLifestyle = async (userId, data) => {
  const existing = await LifestylePreference.findOne({ where: { userId } });

  if (existing) {
    throw new AppError(
      "Lifestyle preferences already exist. Use PATCH /api/lifestyle-preferences/me to update them.",
      409,
    );
  }

  try {
    const created = await LifestylePreference.create({
      ...pickFields(data, LIFESTYLE_FIELDS),
      userId,
    });

    return formatLifestyle(created);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError("Lifestyle preferences already exist for this user.", 409);
    }

    throw error;
  }
};

export const getMyLifestyle = async (userId) => {
  const lifestyle = await LifestylePreference.findOne({ where: { userId } });

  if (!lifestyle) {
    throw new AppError(
      "Lifestyle preferences not found. Please complete the questionnaire first.",
      404,
    );
  }

  return formatLifestyle(lifestyle);
};

export const updateMyLifestyle = async (userId, data) => {
  const updates = pickFields(data, LIFESTYLE_FIELDS);
  assertHasFields(updates);

  const lifestyle = await LifestylePreference.findOne({ where: { userId } });

  if (!lifestyle) {
    throw new AppError("Lifestyle preferences not found. Create them first.", 404);
  }

  await lifestyle.update(updates);

  return formatLifestyle(lifestyle);
};
