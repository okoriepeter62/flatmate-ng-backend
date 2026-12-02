/**
 * Authentication Controller
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Handles incoming authentication requests and connects
 * the routes to the authentication services.
 */

import asyncHandler from "../../utils/async-handler.js";
import AppError from "../../utils/app-error.js";
import { sendSuccess } from "../../utils/api-response.js";

import {
    registerUser,
    loginUser,
    refreshUserToken,
    logoutUser,
    getAuthenticatedUser,
    selectUserType
} from "./services/auth-service.js";

import {
    verifyEmailVerificationToken
} from "./services/email-verification-service.js";

import {
    verifyPhoneOtp
} from "./services/phone-otp-service.js";

import {
    resetPassword
} from "./services/password-reset-service.js";


/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
    const {
        fullName,
        email,
        phone,
        password,
        acceptTerms,
        acceptPrivacyPolicy
    } = req.body;

    const result = await registerUser({
        fullName,
        email,
        phone,
        password,
        acceptTerms,
        acceptPrivacyPolicy
    });

    // Never expose the raw email verification token.
    const { emailVerification, ...userResult } = result;

    return sendSuccess(res, {
        statusCode: 201,
        message: "Account created successfully. Email verification is pending.",
        data: userResult
    });
});


/**
 * Login an existing user
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const result = await loginUser({ email, password });

    return sendSuccess(res, {
        message: "Login successful.",
        data: result
    });
});


/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export const refresh = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    const result = await refreshUserToken(refreshToken);

    return sendSuccess(res, {
        message: "Tokens refreshed successfully.",
        data: result
    });
});


/**
 * Logout the authenticated user
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    await logoutUser(refreshToken, req.user.id);

    return sendSuccess(res, {
        message: "Logout successful."
    });
});


/**
 * Get the currently authenticated user's details
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
    const user = await getAuthenticatedUser(req.user.id);

    return sendSuccess(res, {
        message: "User details retrieved successfully.",
        data: { user }
    });
});


/**
 * Select user type after first login
 * PATCH /api/auth/select-user-type
 */
export const selectUserAccountType = asyncHandler(async (req, res) => {
    const { userType } = req.body;

    const result = await selectUserType(req.user.id, userType);

    return sendSuccess(res, {
        message: "Account type selected successfully.",
        data: result
    });
});


/**
 * Verify user's email address
 * POST /api/auth/email/verify
 */
export const verifyEmail = asyncHandler(async (req, res) => {
    const { token } = req.body;

    let result;

    try {
        result = await verifyEmailVerificationToken(token);
    } catch (error) {
        throw new AppError(error.message, 400);
    }

    return sendSuccess(res, {
        message: "Email address verified successfully.",
        data: {
            verified: result.verified,
            email: result.email
        }
    });
});


/**
 * Resend email verification link
 * POST /api/auth/email/resend
 *
 * Temporarily unavailable until Resend email delivery
 * has been configured.
 */
export const resendEmailVerification = asyncHandler(async (req, res) => {
    throw new AppError(
        "Email verification delivery is not configured yet. Please try again later.",
        503
    );
});


/**
 * Request phone OTP
 * POST /api/auth/phone/otp/request
 *
 * SMS delivery will be activated when Termii is configured.
 */
export const requestPhoneOtp = asyncHandler(async (req, res) => {

    throw new AppError(
        "Phone OTP delivery is not configured yet. Please try again later.",
        503
    );

});


/**
 * Verify phone OTP
 * POST /api/auth/phone/otp/verify
 */
export const verifyPhone = asyncHandler(async (req, res) => {

    const { otp } = req.body;

    let result;

    try {
        result = await verifyPhoneOtp(req.user.id, otp);
    } catch (error) {
        throw new AppError(error.message, 400);
    }

    return sendSuccess(res, {
        message: "Phone number verified successfully.",
        data: {
            verified: result.verified,
            phone: result.phone
        }
    });

});


/**
 * Request password reset
 * POST /api/auth/forgot-password
 *
 * Temporarily unavailable until Resend email delivery
 * has been configured.
 */
export const forgotPassword = asyncHandler(async (req, res) => {

    throw new AppError(
        "Password reset email delivery is not configured yet. Please try again later.",
        503
    );

});


/**
 * Reset account password
 * POST /api/auth/reset-password
 */
export const resetUserPassword = asyncHandler(async (req, res) => {

    const { token, newPassword } = req.body;

    try {
        await resetPassword(token, newPassword);

    } catch (error) {
        throw new AppError(error.message, 400);
    }

    return sendSuccess(res, {
        message: "Password reset successfully."
    });

});