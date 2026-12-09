/**
 * Accommodation Preference Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the type of accommodation and flatmate a user is looking for.
 * Budgets are in Nigerian Naira (NGN) and are compared with rent contributions.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const AccommodationPreference = sequelize.define(
  "AccommodationPreference",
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

    preferredCity: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },

    preferredLocations: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
    },

    minBudget: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    maxBudget: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    accommodationType: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },

    moveInDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    moveInFlexibilityDays: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    preferredGender: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: "ANY",
    },

    // Age range is applied only when the user specifies it.
    minAge: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    maxAge: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    // Religion is an optional preference. null means "no preference".
    preferredReligion: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
  },
  {
    tableName: "AccommodationPreferences",
    timestamps: true,
  },
);

export default AccommodationPreference;
