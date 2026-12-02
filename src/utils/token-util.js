/**
 * Authentication Token Utility
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Generates and verifies JWT access tokens.
 */

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Generate an access token for an authenticated user.
 */
export const generateAccessToken = (user) => {
    if (!env.auth.accessSecret) {
        throw new Error("JWT access secret is not configured.");
    }

    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        env.auth.accessSecret,
        {
            expiresIn: env.auth.accessExpiresIn
        }
    );
};

/**
 * Verify an access token and return its payload.
 */
export const verifyAccessToken = (token) => {
    if (!env.auth.accessSecret) {
        throw new Error("JWT access secret is not configured.");
    }

    return jwt.verify(token, env.auth.accessSecret);
};