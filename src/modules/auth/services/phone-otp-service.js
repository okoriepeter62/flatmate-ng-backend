/**
 * Phone OTP Service
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Manages phone OTP generation, storage
 * and verification.
 */

import { Op } from "sequelize";

import sequelize from "../../../config/database.js";
import User from "../../../models/user-model.js";
import PhoneOtp from "../../../models/phone-otp-model.js";

import {
    generateOtp,
    hashOtp,
    verifyOtp
} from "../../../utils/otp-util.js";

// OTP validity: 5 minutes.
const OTP_EXPIRATION_TIME = 5 * 60 * 1000;

// Maximum incorrect verification attempts.
const MAX_OTP_ATTEMPTS = 5;

/**
 * Generates and stores a new phone OTP.
 */
export const createPhoneOtp = async (userId) => {

    const user = await User.findByPk(userId);

    if (!user) {
        throw new Error("User account not found.");
    }

    if (user.isPhoneVerified) {
        throw new Error("Phone number has already been verified.");
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp);

    const expiresAt = new Date(
        Date.now() + OTP_EXPIRATION_TIME
    );

    await sequelize.transaction(async (transaction) => {

        // Invalidate previous unused OTPs.
        await PhoneOtp.update(
            {
                usedAt: new Date()
            },
            {
                where: {
                    userId,
                    usedAt: null
                },
                transaction
            }
        );

        // Store the new OTP hash.
        await PhoneOtp.create(
            {
                userId,
                phone: user.phone,
                otpHash,
                expiresAt,
                attempts: 0
            },
            { transaction }
        );

    });

    // The original OTP is returned for integration with Termii.
    // Never expose it in production API responses.
    return {
        otp,
        expiresAt
    };
};


/**
 * Verifies a submitted phone OTP.
 */
export const verifyPhoneOtp = async (userId, submittedOtp) => {

    if (!/^\d{6}$/.test(submittedOtp)) {
        throw new Error("OTP must contain exactly six digits.");
    }

    const result = await sequelize.transaction(async (transaction) => {

        const user = await User.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!user) {
            throw new Error("User account not found.");
        }

        if (user.isPhoneVerified) {
            throw new Error("Phone number has already been verified.");
        }

        const otpRecord = await PhoneOtp.findOne({
            where: {
                userId,
                phone: user.phone,
                usedAt: null,
                expiresAt: {
                    [Op.gt]: new Date()
                }
            },
            order: [["createdAt", "DESC"]],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!otpRecord) {
            throw new Error("OTP is invalid or has expired.");
        }

        if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
            throw new Error("Maximum OTP verification attempts exceeded.");
        }

        const isValidOtp = verifyOtp(
            submittedOtp,
            otpRecord.otpHash
        );

        if (!isValidOtp) {

            const newAttempts = otpRecord.attempts + 1;

            await otpRecord.update(
                {
                    attempts: newAttempts,
                    ...(newAttempts >= MAX_OTP_ATTEMPTS
                        ? { usedAt: new Date() }
                        : {})
                },
                { transaction }
            );

            // Return instead of throwing so the transaction commits.
            return {
                success: false,
                message: newAttempts >= MAX_OTP_ATTEMPTS
                    ? "Maximum OTP verification attempts exceeded."
                    : "Incorrect OTP."
            };
        }

        await otpRecord.update(
            {
                usedAt: new Date()
            },
            { transaction }
        );

        await user.update(
            {
                isPhoneVerified: true
            },
            { transaction }
        );

        return {
            success: true,
            verified: true,
            phone: user.phone
        };

    });

    if (!result.success) {
        throw new Error(result.message);
    }

    return result;
};