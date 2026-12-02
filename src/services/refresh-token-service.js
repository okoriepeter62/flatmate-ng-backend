/**
 * Refresh Token Service
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Manages refresh-token storage and session
 * revocation in PostgreSQL.
 */

import { Op } from "sequelize";

import RefreshToken from "../models/refresh-token-model.js";

import {
    generateRefreshToken,
    hashRefreshToken
} from "../utils/refresh-token-util.js";

/**
 * Create and store a refresh token for a user.
 */
export const createRefreshToken = async (userId) => {
    const generatedToken = generateRefreshToken();

    await RefreshToken.create({
        userId,
        tokenHash: generatedToken.tokenHash,
        expiresAt: generatedToken.expiresAt
    });

    // Return the original token to the client.
    // Only its hash is stored in PostgreSQL.
    return {
        token: generatedToken.token,
        expiresAt: generatedToken.expiresAt
    };
};

/**
 * Find a valid refresh token in the database.
 */
export const findValidRefreshToken = async (token) => {
    const tokenHash = hashRefreshToken(token);

    return await RefreshToken.findOne({
        where: {
            tokenHash,
            revokedAt: null,
            expiresAt: {
                [Op.gt]: new Date()
            }
        }
    });
};

/**
 * Revoke a specific refresh token.
 */
export const revokeRefreshToken = async (tokenId) => {
    const [updatedRows] = await RefreshToken.update(
        {
            revokedAt: new Date()
        },
        {
            where: {
                id: tokenId,
                revokedAt: null
            }
        }
    );

    return updatedRows > 0;
};

/**
 * Revoke all active refresh tokens belonging to a user.
 */
export const revokeAllUserRefreshTokens = async (userId) => {
    const [updatedRows] = await RefreshToken.update(
        {
            revokedAt: new Date()
        },
        {
            where: {
                userId,
                revokedAt: null
            }
        }
    );

    return updatedRows;
};