
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Match = sequelize.define(
  "Match",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    userOneId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    userTwoId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("ACTIVE", "UNMATCHED"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },
  },
  {
    tableName: "Matches",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["userOneId", "userTwoId"],
      },
    ],
  },
);

export default Match;
