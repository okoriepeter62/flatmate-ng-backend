/**
 * Verification Model
 *
 * Project: Flatmate NG
 * Developer: Person 2 (submission) and Person 4 (admin review)
 * Purpose: Defines identity and workplace document verification requests.
 *
 * Not to be confused with email/phone verification, which Person 1 handles
 * in the auth module.
 *
 * SECURITY: storageKey points to a PRIVATE file. It must never be returned to
 * ordinary users or turned into a public URL.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Verification = sequelize.define(
  "Verification",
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
    },

    // IDENTITY or WORKPLACE
    verificationType: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    documentType: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },

    storageKey: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },

    originalName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    sizeBytes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    // PENDING, APPROVED or REJECTED
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "PENDING",
    },

    // Person 4 fills these when an admin reviews the request.
    adminComment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "Verifications",
    timestamps: true,
  },
);

export default Verification;
