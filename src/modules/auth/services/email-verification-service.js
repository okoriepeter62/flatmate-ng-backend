/**
 * Email Verification Service
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Generates, stores and verifies secure
 * email verification tokens.
 */

import { randomBytes, createHash } from "crypto";
import { Op } from "sequelize";

import sequelize from "../../../config/database.js";
import User from "../../../models/user-model.js";
import EmailVerificationToken from "../../../models/email-verification-token-model.js";


/**
 * Generates a secure email verification token.
 */
const generateVerificationToken = () => {
    const token = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    return { token, tokenHash };
};


/**
 * Creates an email verification token for a user.
 *
 * Token validity: 24 hours.
 * Accepts an optional transaction so registration
 * and token creation can be completed atomically.
 */
export const createEmailVerificationToken = async (
    userId,
    externalTransaction = null
) => {

    const createToken = async (transaction) => {

        const user = await User.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!user) {
            throw new Error("User account not found.");
        }

        if (user.isEmailVerified) {
            throw new Error("Email address has already been verified.");
        }

        const { token, tokenHash } = generateVerificationToken();

        const expiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );

        // Invalidate previous unused verification tokens.
        await EmailVerificationToken.update(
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

        // Store the new hashed token.
        await EmailVerificationToken.create(
            {
                userId,
                tokenHash,
                expiresAt
            },
            { transaction }
        );

        return {
            token,
            expiresAt
        };
    };

    if (externalTransaction) {
        return createToken(externalTransaction);
    }

    return sequelize.transaction(createToken);
};


/**
 * Verifies an email verification token.
 *
 * A token can only be used once.
 */
export const verifyEmailVerificationToken = async (token) => {

    if (!token || typeof token !== "string") {
        throw new Error("A valid verification token is required.");
    }

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    return await sequelize.transaction(async (transaction) => {

        const verificationRecord = await EmailVerificationToken.findOne({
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

        if (!verificationRecord) {
            throw new Error("Verification token is invalid or has expired.");
        }

        const user = await User.findByPk(
            verificationRecord.userId,
            { transaction }
        );

        if (!user) {
            throw new Error("User account not found.");
        }

        if (!user.isEmailVerified) {

            await user.update(
                {
                    isEmailVerified: true
                },
                { transaction }
            );

        }

        // Mark token as used.
        await verificationRecord.update(
            {
                usedAt: new Date()
            },
            { transaction }
        );

        return {
            verified: true,
            email: user.email
        };

    });
};