/**
 * Refresh Token Model
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Defines the RefreshToken model for
 * managing secure user authentication sessions.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const RefreshToken = sequelize.define(
    "RefreshToken",
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
            allowNull: false
        },

        userId: {
            type: DataTypes.UUID,
            allowNull: false
        },

        tokenHash: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true
        },

        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false
        },

        revokedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },

        replacedByTokenId: {
            type: DataTypes.UUID,
            allowNull: true
        }
    },
    {
        tableName: "RefreshTokens",
        timestamps: true
    }
);

export default RefreshToken;