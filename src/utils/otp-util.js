/**
 * OTP Utility
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Generates six-digit OTPs and securely
 * hashes and verifies them using HMAC-SHA256.
 */

import { randomInt, createHmac, timingSafeEqual } from "crypto";
import { env } from "../config/env.js";

/**
 * Generates a cryptographically secure six-digit OTP.
 */
export const generateOtp = () => {
    return String(randomInt(100000, 1000000));
};

/**
 * Creates an HMAC-SHA256 hash of an OTP.
 */
export const hashOtp = (otp) => {
    if (!env.auth.otpHashSecret) {
        throw new Error("OTP hash secret is not configured.");
    }

    if (!/^\d{6}$/.test(otp)) {
        throw new Error("OTP must contain exactly six digits.");
    }

    return createHmac("sha256", env.auth.otpHashSecret)
        .update(otp)
        .digest("hex");
};

/**
 * Compares an OTP against its stored hash.
 */
export const verifyOtp = (otp, storedHash) => {
    if (!/^\d{6}$/.test(otp) || !storedHash) {
        return false;
    }

    const generatedHash = hashOtp(otp);

    const generatedBuffer = Buffer.from(generatedHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (generatedBuffer.length !== storedBuffer.length) {
        return false;
    }

    return timingSafeEqual(generatedBuffer, storedBuffer);
};