/**
 * Accommodation Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines accommodation listings created by Room Havers.
 * All money values are in Nigerian Naira (NGN).
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Accommodation = sequelize.define(
  "Accommodation",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    // The Room Haver who owns this listing.
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },

    location: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    accommodationType: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },

    totalRent: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    // What the incoming flatmate pays. Matching compares budgets with this value.
    rentContribution: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    availableRooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    availableFrom: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    genderPreference: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: "ANY",
    },

    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  {
    tableName: "Accommodations",
    timestamps: true,
  },
);

export default Accommodation;
