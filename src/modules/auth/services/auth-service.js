/**
 * Authentication Service
 *
 * Project: Flatmate NG
 * Developer: Person 1
 *
 * Purpose:
 * Handles user registration, login, token refresh,
 * logout, authenticated user retrieval and user-type selection.
 */

import { Op } from "sequelize";
import sequelize from "../../../config/database.js";

import User from "../../../models/user-model.js";
import RefreshToken from "../../../models/refresh-token-model.js";

import {
  hashPassword,
  comparePassword,
  performDummyPasswordComparison,
} from "../../../utils/password-util.js";

import { generateAccessToken } from "../../../utils/token-util.js";

import {
  generateRefreshToken,
  hashRefreshToken,
} from "../../../utils/refresh-token-util.js";

import { createEmailVerificationToken } from "./email-verification-service.js";

import AppError from "../../../utils/app-error.js";

/**
 * Return safe user information.
 *
 * Never expose the user's password hash.
 */
const formatUserResponse = (user) => {
  const { password, ...safeUser } = user.get({ plain: true });

  return safeUser;
};

/**
 * Register a new user.
 *
 * Account type is deliberately not selected during registration.
 * User creation and email verification token creation happen
 * within one database transaction.
 */
export const registerUser = async ({
  fullName,
  email,
  phone,
  password,
  acceptTerms,
  acceptPrivacyPolicy,
}) => {
  if (!fullName || !email || !phone || !password) {
    throw new AppError(
      "All required registration fields must be provided.",
      400,
    );
  }

  if (acceptTerms !== true || acceptPrivacyPolicy !== true) {
    throw new AppError(
      "You must accept the Terms and Privacy Policy to register.",
      400,
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  // Check whether the email or phone number already exists.
  const existingUser = await User.findOne({
    where: {
      [Op.or]: [{ email: normalizedEmail }, { phone: normalizedPhone }],
    },
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw new AppError("Email address is already registered.", 409);
    }

    throw new AppError("Phone number is already registered.", 409);
  }

  // Securely hash the user's password.
  const hashedPassword = await hashPassword(password);

  try {
    // Create the user and verification token atomically.
    const result = await sequelize.transaction(async (transaction) => {
      const user = await User.create(
        {
          fullName: fullName.trim(),
          email: normalizedEmail,
          phone: normalizedPhone,
          password: hashedPassword,

          // User selects this after logging in.
          role: null,
          hasSelectedUserType: false,

          acceptedTerms: true,
          acceptedPrivacyPolicy: true,
        },
        { transaction },
      );

      const emailVerification = await createEmailVerificationToken(
        user.id,
        transaction,
      );

      return {
        user,
        emailVerification,
      };
    });

    return {
      user: formatUserResponse(result.user),
      emailVerification: result.emailVerification,
    };
  } catch (error) {
    // Handle duplicate email/phone race conditions.
    if (error.name === "SequelizeUniqueConstraintError") {
      throw new AppError(
        "Email address or phone number is already registered.",
        409,
      );
    }

    throw error;
  }
};

/**
 * Authenticate a user.
 *
 * Valid credentials generate:
 * - A JWT access token.
 * - A secure refresh token.
 */
export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError("Email and password are required.", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    where: {
      email: normalizedEmail,
    },
  });

  if (!user) {
    await performDummyPasswordComparison(password);

    throw new AppError("Invalid email or password.", 401);
  }

  // Verify the submitted password.
  const passwordMatches = await comparePassword(password, user.password);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password.", 401);
  }

  // Check whether the account is suspended.
  if (user.status !== "ACTIVE") {
    throw new AppError("Your account is currently suspended.", 403);
  }

  // Generate access token.
  const accessToken = generateAccessToken(user);

  // Generate and store refresh token.
  const generatedRefreshToken = generateRefreshToken();

  await RefreshToken.create({
    userId: user.id,
    tokenHash: generatedRefreshToken.tokenHash,
    expiresAt: generatedRefreshToken.expiresAt,
  });

  return {
    user: formatUserResponse(user),

    accessToken,

    refreshToken: generatedRefreshToken.token,

    refreshTokenExpiresAt: generatedRefreshToken.expiresAt,
  };
};

/**
 * Refresh authentication tokens.
 *
 * The old refresh token is revoked and replaced
 * with a new refresh token.
 */
export const refreshUserToken = async (submittedToken) => {
  if (!submittedToken || typeof submittedToken !== "string") {
    throw new AppError("Refresh token is required.", 400);
  }

  const tokenHash = hashRefreshToken(submittedToken);

  const generatedRefreshToken = generateRefreshToken();

  const result = await sequelize.transaction(async (transaction) => {
    // Find and lock the submitted refresh token.
    const existingToken = await RefreshToken.findOne({
      where: {
        tokenHash,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!existingToken) {
      throw new AppError("Invalid refresh token.", 401);
    }

    // Detect reuse of a previously rotated refresh token.
    if (existingToken.revokedAt) {
      // A replacement token means this token was previously rotated.
      if (existingToken.replacedByTokenId) {
        await RefreshToken.update(
          {
            revokedAt: new Date(),
          },
          {
            where: {
              userId: existingToken.userId,
              revokedAt: null,
            },
            transaction,
          },
        );

        return {
          reused: true,
        };
      }

      // A revoked token without a replacement may have been
      // revoked through logout or password reset.
      throw new AppError("Refresh token has been revoked.", 401);
    }

    if (new Date(existingToken.expiresAt) <= new Date()) {
      throw new AppError("Refresh token has expired.", 401);
    }

    const user = await User.findByPk(existingToken.userId, {
      transaction,
    });

    if (!user || user.status !== "ACTIVE") {
      throw new AppError("User account is unavailable.", 403);
    }

    // Create replacement refresh token.
    const replacementToken = await RefreshToken.create(
      {
        userId: user.id,
        tokenHash: generatedRefreshToken.tokenHash,
        expiresAt: generatedRefreshToken.expiresAt,
      },
      { transaction },
    );

    // Revoke the previous token and link its replacement.
    await existingToken.update(
      {
        revokedAt: new Date(),
        replacedByTokenId: replacementToken.id,
      },
      { transaction },
    );

    return {
      user,
      refreshTokenId: replacementToken.id,
    };
  });

  if (result.reused) {
    throw new AppError(
      "Refresh token reuse detected. Please log in again.",
      401,
    );
  }

  return {
    user: formatUserResponse(result.user),

    accessToken: generateAccessToken(result.user),

    refreshToken: generatedRefreshToken.token,

    refreshTokenExpiresAt: generatedRefreshToken.expiresAt,
  };
};

/**
 * Logout a user.
 *
 * Revokes the refresh token supplied by the client.
 */
export const logoutUser = async (submittedToken, userId) => {
  if (!submittedToken || typeof submittedToken !== "string") {
    throw new AppError("Refresh token is required.", 400);
  }

  const tokenHash = hashRefreshToken(submittedToken);

  const refreshToken = await RefreshToken.findOne({
    where: {
      tokenHash,
      userId,
      revokedAt: null,
    },
  });

  if (refreshToken) {
    await refreshToken.update({
      revokedAt: new Date(),
    });
  }

  return {
    success: true,
    message: "Logged out successfully.",
  };
};

/**
 * Retrieve the currently authenticated user.
 */
export const getAuthenticatedUser = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError("User account not found.", 404);
  }

  return formatUserResponse(user);
};

/**
 * Allow a user to select their account type.
 *
 * Available types:
 * ROOM_SEEKER
 * ROOM_HAVER
 *
 * ADMIN cannot be selected through this endpoint.
 */
/**
 * Allow a user to select their account type.
 *
 * Selection happens after login.
 *
 * Available types:
 * ROOM_SEEKER
 * ROOM_HAVER
 *
 * ADMIN cannot be selected through this endpoint.
 *
 * A database transaction and row lock prevent
 * simultaneous account-type selection.
 */
export const selectUserType = async (userId, userType) => {
  const allowedUserTypes = ["ROOM_SEEKER", "ROOM_HAVER"];

  if (!allowedUserTypes.includes(userType)) {
    throw new AppError(
      "Invalid user type. Select ROOM_SEEKER or ROOM_HAVER.",
      400,
    );
  }

  return sequelize.transaction(async (transaction) => {
    // Lock the user record while selecting an account type.
    const user = await User.findByPk(userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError("User account not found.", 404);
    }

    if (user.status !== "ACTIVE") {
      throw new AppError("Your account is currently suspended.", 403);
    }

    if (user.hasSelectedUserType) {
      throw new AppError("You have already selected your account type.", 409);
    }

    await user.update(
      {
        role: userType,
        hasSelectedUserType: true,
      },
      { transaction },
    );

    return {
      user: formatUserResponse(user),
    };
  });
};
