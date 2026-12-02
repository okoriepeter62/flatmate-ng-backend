/**
 * Email Verification Token Model
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Defines the EmailVerificationToken model
 * and its relationship with the Users table.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const EmailVerificationToken = sequelize.define(
    "EmailVerificationToken",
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
        tableName: "EmailVerificationTokens",
        timestamps: true
    }
);

export default EmailVerificationToken;