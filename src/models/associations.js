/**
 * Model Associations
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Defines relationships between database models.
 */

import User from "./user-model.js";
import RefreshToken from "./refresh-token-model.js";
import EmailVerificationToken from "./email-verification-token-model.js";
import PhoneOtp from "./phone-otp-model.js";
import PasswordResetToken from "./password-reset-token-model.js";
import Interest from "./interest-model.js";
import Match from "./match-model.js";

// One user can have multiple refresh tokens.
User.hasMany(RefreshToken, {
  foreignKey: "userId",
  as: "refreshTokens",
});

RefreshToken.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// A refresh token can reference its replacement token.
RefreshToken.belongsTo(RefreshToken, {
  foreignKey: "replacedByTokenId",
  as: "replacedByToken",
});

// One user can have multiple email verification tokens.
User.hasMany(EmailVerificationToken, {
  foreignKey: "userId",
  as: "emailVerificationTokens",
});

EmailVerificationToken.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// One user can have multiple phone OTP records.
User.hasMany(PhoneOtp, {
  foreignKey: "userId",
  as: "phoneOtps",
});

PhoneOtp.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// One user can have multiple password reset tokens.
User.hasMany(PasswordResetToken, {
  foreignKey: "userId",
  as: "passwordResetTokens",
});

PasswordResetToken.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// One user can send multiple interests.
User.hasMany(Interest, {
  foreignKey: "senderId",
  as: "sentInterests",
});

// One user can receive multiple interests.
User.hasMany(Interest, {
  foreignKey: "receiverId",
  as: "receivedInterests",
});

Interest.belongsTo(User, {
  foreignKey: "senderId",
  as: "sender",
});

Interest.belongsTo(User, {
  foreignKey: "receiverId",
  as: "receiver",
});

// Match associations
User.hasMany(Match, {
  foreignKey: "userOneId",
  as: "matchesAsUserOne",
});

User.hasMany(Match, {
  foreignKey: "userTwoId",
  as: "matchesAsUserTwo",
});

Match.belongsTo(User, {
  foreignKey: "userOneId",
  as: "userOne",
});

Match.belongsTo(User, {
  foreignKey: "userTwoId",
  as: "userTwo",
});

export {
  User,
  RefreshToken,
  EmailVerificationToken,
  PhoneOtp,
  PasswordResetToken,
  Interest,
  Match,
};
