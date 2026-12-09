/**
 * Profile Model
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the Profile model, the personal information
 * shown to other users.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Profile = sequelize.define(
  "Profile",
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

    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    gender: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },

    religion: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    bio: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },

    city: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
  },
  {
    tableName: "Profiles",
    timestamps: true,
  },
);

export default Profile;
