/**
 * Phone OTP Model
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Defines the PhoneOtp model for
 * secure phone number verification.
 */

import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const PhoneOtp = sequelize.define(
    "PhoneOtp",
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

        phone: {
            type: DataTypes.STRING(20),
            allowNull: false
        },

        otpHash: {
            type: DataTypes.STRING(255),
            allowNull: false
        },

        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false
        },

        attempts: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },

        usedAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        tableName: "PhoneOtps",
        timestamps: true
    }
);

export default PhoneOtp;