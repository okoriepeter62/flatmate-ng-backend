/**
 * Validation Middleware
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Checks Express Validator results and prevents
 * invalid requests from reaching controllers.
 */

import { validationResult } from "express-validator";


const validateRequest = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {

        const formattedErrors = errors.array().map((error) => ({
            field: error.path,
            message: error.msg
        }));

        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: formattedErrors
        });
    }

    next();
};

export default validateRequest;
