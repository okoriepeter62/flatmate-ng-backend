/**
 * Authentication Validation
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Validates incoming authentication requests
 * using Express Validator.
 */

import { body } from "express-validator";

// -----------------------------------------
// USER REGISTRATION VALIDATION
// -----------------------------------------

export const registerValidation = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required.")
    .isLength({ min: 10, max: 20 })
    .withMessage("Please provide a valid phone number.")
    .matches(/^\+?[0-9]{10,19}$/)
    .withMessage(
      "Phone number must contain only digits and an optional leading +.",
    ),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain at least one special character."),

  body("acceptTerms")
    .custom((value) => value === true)
    .withMessage("You must accept the Terms and Conditions."),

  body("acceptPrivacyPolicy")
    .custom((value) => value === true)
    .withMessage("You must accept the Privacy Policy."),
];

// -----------------------------------------
// LOGIN VALIDATION
// -----------------------------------------

export const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required."),
];

// -----------------------------------------
// REFRESH TOKEN VALIDATION
// -----------------------------------------

export const refreshTokenValidation = [
    body("refreshToken")
        .notEmpty()
        .withMessage("Refresh token is required.")
        .bail()
        .isString()
        .withMessage("Refresh token must be a string.")
        .bail()
        .isLength({ min: 128, max: 128 })
        .withMessage("Invalid refresh token format.")
        .bail()
        .matches(/^[a-f0-9]{128}$/)
        .withMessage("Invalid refresh token format."),
];

// -----------------------------------------
// LOGOUT VALIDATION
// -----------------------------------------

export const logoutValidation = [
  body("refreshToken")
    .notEmpty()
    .withMessage("Refresh token is required.")
    .isString()
    .withMessage("Refresh token must be a string."),
];

// -----------------------------------------
// USER TYPE SELECTION VALIDATION
// -----------------------------------------

export const selectUserTypeValidation = [
  body("userType")
    .notEmpty()
    .withMessage("User type is required.")
    .isIn(["ROOM_SEEKER", "ROOM_HAVER"])
    .withMessage("User type must be ROOM_SEEKER or ROOM_HAVER."),
];

// -----------------------------------------
// EMAIL VERIFICATION VALIDATION
// -----------------------------------------

export const emailVerificationValidation = [
  body("token")
    .notEmpty()
    .withMessage("Email verification token is required.")
    .isString()
    .withMessage("Verification token must be a string.")
    .isLength({ min: 64, max: 64 })
    .withMessage("Verification token must be exactly 64 characters.")
    .isHexadecimal()
    .withMessage("Verification token must be a valid hexadecimal string."),
];

// -----------------------------------------
// RESEND EMAIL VERIFICATION VALIDATION
// -----------------------------------------

export const emailResendValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
];

// -----------------------------------------
// PHONE OTP VALIDATION
// -----------------------------------------

export const phoneOtpValidation = [
  body("otp")
    .notEmpty()
    .withMessage("OTP is required.")
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must contain exactly six digits.")
    .isNumeric()
    .withMessage("OTP must contain only numbers."),
];

// -----------------------------------------
// FORGOT PASSWORD VALIDATION
// -----------------------------------------

export const forgotPasswordValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required.")
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
];

// -----------------------------------------
// RESET PASSWORD VALIDATION
// -----------------------------------------

export const resetPasswordValidation = [
  body("token")
    .notEmpty()
    .withMessage("Password reset token is required.")
    .isString()
    .withMessage("Password reset token must be a string."),

  body("newPassword")
    .notEmpty()
    .withMessage("New password is required.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number.")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain at least one special character."),
];
