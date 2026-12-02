/**
 * Authentication Middleware
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Verifies JWT access tokens and identifies
 * the authenticated user making a request.
 *
 * Used by all protected API routes.
 */

import asyncHandler from "../utils/async-handler.js";
import AppError from "../utils/app-error.js";
import { verifyAccessToken } from "../utils/token-util.js";
import User from "../models/user-model.js";


const protect = asyncHandler(async (req, res, next) => {

    // 1. Read the Authorization header.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication required. Please provide an access token.", 401);
    }

    // 2. Extract the token.
    const token = authHeader.split(" ")[1];

    if (!token) {
        throw new AppError("Access token is missing.", 401);
    }

    // 3. Verify the JWT.
    let decodedToken;

    try {
        decodedToken = verifyAccessToken(token);
    } catch (error) {
        throw new AppError("Invalid or expired access token. Please log in again.", 401);
    }

    // 4. Retrieve the user from the database.
    const user = await User.findByPk(decodedToken.id);

    if (!user) {
        throw new AppError("The account associated with this token no longer exists.", 401);
    }

    // 5. Check account status.
    if (user.status !== "ACTIVE") {
        throw new AppError("Your account is suspended. Please contact support.", 403);
    }

    // 6. Attach the authenticated user to the request.
    req.user = user;

    // 7. Continue to the next middleware or controller.
    next();
});

export default protect;