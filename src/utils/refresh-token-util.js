/**
 * Refresh Token Utility
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Generates secure refresh tokens, hashes them,
 * and calculates their expiration dates.
 */

import { randomBytes, createHash } from "crypto";
import { env } from "../config/env.js";

/**
 * Convert duration strings such as 7d, 24h or 30m to milliseconds.
 */
const parseDuration = (duration) => {
    const match = /^(\d+)([smhd])$/.exec(duration);

    if (!match) {
        throw new Error("Invalid refresh token expiration format.");
    }

    const value = Number(match[1]);
    const unit = match[2];

    const multipliers = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: 24 * 60 * 60 * 1000
    };

    return value * multipliers[unit];
};

/**
 * Generate a cryptographically secure refresh token.
 */
export const generateRefreshToken = () => {
    const token = randomBytes(64).toString("hex");

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    const expiresAt = new Date(
        Date.now() + parseDuration(env.auth.refreshExpiresIn)
    );

    return {
        token,
        tokenHash,
        expiresAt
    };
};

/**
 * Hash an existing refresh token for database lookup.
 */
export const hashRefreshToken = (token) => {
    return createHash("sha256")
        .update(token)
        .digest("hex");
};