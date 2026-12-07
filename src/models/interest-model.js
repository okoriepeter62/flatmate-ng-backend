
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Interest = sequelize.define(
  "Interest",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    receiverId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("INTERESTED", "PASSED"),
      allowNull: false,
      defaultValue: "INTERESTED",
    },
  },
  {
    tableName: "Interests",
    timestamps: true,
  },
);

export default Interest;
