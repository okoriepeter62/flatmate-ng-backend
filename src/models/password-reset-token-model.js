/**
 * Password Reset Token Model
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Defines the PasswordResetToken model
 * for secure password recovery.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const PasswordResetToken = sequelize.define(
    "PasswordResetToken",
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

        usedAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        tableName: "PasswordResetTokens",
        timestamps: true
    }
);

export default PasswordResetToken;