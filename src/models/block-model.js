import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Block = sequelize.define(
  "Block",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    blockerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    blockedUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  },
  {
    tableName: "Blocks",
    timestamps: true,
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ["blockerId", "blockedUserId"],
      },
    ],
    validate: {
      cannotBlockSelf() {
        if (this.blockerId === this.blockedUserId) {
          throw new Error("Users cannot block themselves.");
        }
      },
    },
  },
);

export default Block;
