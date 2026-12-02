/**
 * Role-Based Access Middleware
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Restricts access to protected endpoints based
 * on the authenticated user's account role.
 *
 * Used by all backend developers.
 */

import AppError from "../utils/app-error.js";

/**
 * Allow access only to users with specified roles.
 *
 * Example:
 * authorizeRoles("ADMIN")
 * authorizeRoles("ROOM_SEEKER", "ROOM_HAVER")
 */
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Ensure the user is authenticated first.
        if (!req.user) {
            return next(
                new AppError("Authentication required.", 401)
            );
        }

        // Ensure the user has selected an account type.
        if (!req.user.role) {
            return next(
                new AppError("Please select your account type before accessing this resource.", 403)
            );
        }

        // Check whether the user's role is permitted.
        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new AppError("You do not have permission to access this resource.", 403)
            );
        }

        next();
    };
};

export default authorizeRoles;
