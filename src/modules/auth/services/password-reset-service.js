/**
 * Password Reset Service
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Handles secure password reset token generation,
 * validation, and password updates.
 */

import { randomBytes, createHash } from "crypto";
import { Op } from "sequelize";

import sequelize from "../../../config/database.js";

import User from "../../../models/user-model.js";
import PasswordResetToken from "../../../models/password-reset-token-model.js";
import RefreshToken from "../../../models/refresh-token-model.js";

import { hashPassword } from "../../../utils/password-util.js";

/**
 * Generate a secure password reset token.
 *
 * The original token is returned to the application.
 * Only its SHA-256 hash is stored in the database.
 */
const generatePasswordResetToken = () => {
    const token = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    return { token, tokenHash };
};

/**
 * Create a password reset token for a user.
 *
 * Token validity: 1 hour.
 *
 * Previous unused tokens are invalidated.
 */
export const createPasswordResetToken = async (userId) => {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new Error("User account not found.");
    }

    const { token, tokenHash } = generatePasswordResetToken();

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await sequelize.transaction(async (transaction) => {

        // Invalidate previous unused password reset tokens.
        await PasswordResetToken.update(
            { usedAt: new Date() },
            {
                where: {
                    userId,
                    usedAt: null
                },
                transaction
            }
        );

        // Store the hashed token.
        await PasswordResetToken.create(
            {
                userId,
                tokenHash,
                expiresAt
            },
            { transaction }
        );

    });

    return {
        token,
        expiresAt
    };
};

/**
 * Verify a password reset token and update the password.
 *
 * The token must:
 * - Exist in the database.
 * - Not have been used.
 * - Not have expired.
 *
 * After successful password reset:
 * - The token is marked as used.
 * - The new password is securely hashed.
 * - All active refresh tokens are revoked.
 */
export const resetPassword = async (token, newPassword) => {

    if (!token || typeof token !== "string") {
        throw new Error("A valid password reset token is required.");
    }

    if (!newPassword || typeof newPassword !== "string") {
        throw new Error("A valid new password is required.");
    }

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    return await sequelize.transaction(async (transaction) => {

        // Find and lock the reset token.
        const resetRecord = await PasswordResetToken.findOne({
            where: {
                tokenHash,
                usedAt: null,
                expiresAt: {
                    [Op.gt]: new Date()
                }
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!resetRecord) {
            throw new Error("Password reset token is invalid or has expired.");
        }

        // Find the account associated with the token.
        const user = await User.findByPk(resetRecord.userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!user) {
            throw new Error("User account not found.");
        }

        // Securely hash the new password.
        const hashedPassword = await hashPassword(newPassword);

        // Update the user's password.
        await user.update(
            { password: hashedPassword },
            { transaction }
        );

        // Mark the reset token as used.
        await resetRecord.update(
            { usedAt: new Date() },
            { transaction }
        );

        // Revoke all active refresh tokens for this account.
        await RefreshToken.update(
            { revokedAt: new Date() },
            {
                where: {
                    userId: user.id,
                    revokedAt: null
                },
                transaction
            }
        );

        return {
            success: true,
            message: "Password reset successfully."
        };

    });
};