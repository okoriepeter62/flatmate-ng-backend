/**
 * Profile Photo Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the ProfilePhoto model. Photos are stored on Cloudinary;
 * this table keeps the references (maximum 4 per profile).
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ProfilePhoto = sequelize.define(
  "ProfilePhoto",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    profileId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    url: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },

    // Cloudinary public_id, needed to delete the image later.
    publicId: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "ProfilePhotos",
    timestamps: true,
  },
);

export default ProfilePhoto;
