import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Report = sequelize.define(
  "Report",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    reporterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },

    reportedUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },

    reason: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM(
        "PENDING",
        "UNDER_REVIEW",
        "RESOLVED",
        "DISMISSED",
      ),
      allowNull: false,
      defaultValue: "PENDING",
    },

    adminComment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    },
  },
  {
    tableName: "Reports",
    timestamps: true,

    validate: {
      cannotReportSelf() {
        if (this.reporterId === this.reportedUserId) {
          throw new Error("Users cannot report themselves.");
        }
      },
    },

    indexes: [
      { fields: ["reporterId"] },
      { fields: ["reportedUserId"] },
      { fields: ["reviewedBy"] },
      { fields: ["status"] },
    ],
  },
);

export default Report;