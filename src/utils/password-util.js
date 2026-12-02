/**
 * Password Utility
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Securely hashes and verifies user passwords.
 */

import bcrypt from "bcryptjs";

/**
 * Generate a dummy hash for login security.
 * This helps make login timing more consistent
 * when an email address does not exist.
 */
const dummyPasswordHashPromise = bcrypt.hash(
    "FlatmateNG-dummy-password-not-for-login",
    12
);

/**
 * Hash a password before storing it in the database.
 */
export const hashPassword = async (password) => {
    return await bcrypt.hash(password, 12);
};

/**
 * Compare a supplied password with its stored hash.
 */
export const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

/**
 * Perform a dummy password comparison when a user
 * cannot be found during login.
 */
export const performDummyPasswordComparison = async (password) => {
    const dummyHash = await dummyPasswordHashPromise;

    return await bcrypt.compare(password, dummyHash);
};