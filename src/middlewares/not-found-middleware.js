/**
 * Not Found Middleware
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Handles requests to API endpoints that do not exist.
 *
 * Used by all backend developers.
 */

const notFoundMiddleware = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
};

export default notFoundMiddleware;