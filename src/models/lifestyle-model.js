/**
 * Lifestyle Preference Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the lifestyle questionnaire answers used to
 * calculate compatibility between users.
 *
 * The answers are stored as plain text and validated against
 * src/constants/options.js, so the allowed values can change without a migration.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const LifestylePreference = sequelize.define(
  "LifestylePreference",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },

    cleanliness: { type: DataTypes.STRING(30), allowNull: false },
    noiseTolerance: { type: DataTypes.STRING(30), allowNull: false },
    visitors: { type: DataTypes.STRING(30), allowNull: false },
    smoking: { type: DataTypes.STRING(30), allowNull: false },
    pets: { type: DataTypes.STRING(30), allowNull: false },
    paysBillsOnTime: { type: DataTypes.BOOLEAN, allowNull: false },
    privacyPreference: { type: DataTypes.STRING(30), allowNull: false },
    cookingHabits: { type: DataTypes.STRING(30), allowNull: false },
    kitchenHabits: { type: DataTypes.STRING(30), allowNull: false },
    workSchedule: { type: DataTypes.STRING(30), allowNull: false },
    sleepTime: { type: DataTypes.STRING(30), allowNull: false },
  },
  {
    tableName: "LifestylePreferences",
    timestamps: true,
  },
);

export default LifestylePreference;
