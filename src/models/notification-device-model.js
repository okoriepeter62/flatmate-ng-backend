
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const NotificationDevice = sequelize.define(
  "NotificationDevice",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    pushToken: {
      type: DataTypes.STRING(500),
      allowNull: false,
      unique: true,
    },
    platform: {
      type: DataTypes.ENUM("IOS", "ANDROID"),
      allowNull: false,
    },
    deviceName: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
  },
  {
    tableName: "NotificationDevices",
    timestamps: true,
  }
);

export default NotificationDevice;
