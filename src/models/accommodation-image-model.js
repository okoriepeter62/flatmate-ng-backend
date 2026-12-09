/**
 * Accommodation Image Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines accommodation photos. Images are stored on Cloudinary;
 * this table keeps the references.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const AccommodationImage = sequelize.define(
  "AccommodationImage",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    accommodationId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    url: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },

    publicId: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "AccommodationImages",
    timestamps: true,
  },
);

export default AccommodationImage;
