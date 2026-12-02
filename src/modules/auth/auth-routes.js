/**
 * Authentication Routes
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Defines authentication API endpoints and connects
 * controllers, validation, and authentication middleware.
 */

import express from "express";

import {
    register,
    login,
    refresh,
    logout,
    getMe,
    selectUserAccountType,
    verifyEmail,
    resendEmailVerification,
    requestPhoneOtp,
    verifyPhone,
    forgotPassword,
    resetUserPassword
} from "./auth-controller.js";

import protect from "../../middlewares/auth-middleware.js";
import validateRequest from "../../middlewares/validation-middleware.js";

import {
    registerValidation,
    loginValidation,
    refreshTokenValidation,
    logoutValidation,
    selectUserTypeValidation,
    emailVerificationValidation,
    emailResendValidation,
    phoneOtpValidation,
    forgotPasswordValidation,
    resetPasswordValidation
} from "./auth-validation.js";

const router = express.Router();


// -----------------------------------------
// PUBLIC AUTHENTICATION ROUTES
// -----------------------------------------

router.post(
    "/register",
    registerValidation,
    validateRequest,
    register
);

router.post(
    "/login",
    loginValidation,
    validateRequest,
    login
);

router.post(
    "/refresh",
    refreshTokenValidation,
    validateRequest,
    refresh
);


// -----------------------------------------
// EMAIL VERIFICATION ROUTES
// -----------------------------------------

router.post(
    "/email/verify",
    emailVerificationValidation,
    validateRequest,
    verifyEmail
);

router.post(
    "/email/resend",
    emailResendValidation,
    validateRequest,
    resendEmailVerification
);


// -----------------------------------------
// PASSWORD RECOVERY ROUTES
// -----------------------------------------

router.post(
    "/forgot-password",
    forgotPasswordValidation,
    validateRequest,
    forgotPassword
);

router.post(
    "/reset-password",
    resetPasswordValidation,
    validateRequest,
    resetUserPassword
);


// -----------------------------------------
// PROTECTED AUTHENTICATION ROUTES
// -----------------------------------------

router.post(
    "/logout",
    protect,
    logoutValidation,
    validateRequest,
    logout
);

router.get(
    "/me",
    protect,
    getMe
);

router.patch(
    "/select-user-type",
    protect,
    selectUserTypeValidation,
    validateRequest,
    selectUserAccountType
);


// -----------------------------------------
// PHONE OTP ROUTES
// -----------------------------------------

router.post(
    "/phone/otp/request",
    protect,
    requestPhoneOtp
);

router.post(
    "/phone/otp/verify",
    protect,
    phoneOtpValidation,
    validateRequest,
    verifyPhone
);

export default router;