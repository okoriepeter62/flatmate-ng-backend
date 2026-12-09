/**
 * Person 2 Model Associations
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Defines the relationships for profiles, preferences, lifestyle,
 * accommodations and verifications. Person 2 services import their models from
 * this file, which makes sure these relationships are always loaded.
 *
 * Kept separate from associations.js so Person 1's shared file is not edited.
 * The team can merge the two files later if preferred.
 */

import User from "./user-model.js";
import Profile from "./profile-model.js";
import ProfilePhoto from "./profile-photo-model.js";
import AccommodationPreference from "./preference-model.js";
import LifestylePreference from "./lifestyle-model.js";
import Accommodation from "./accommodation-model.js";
import AccommodationImage from "./accommodation-image-model.js";
import Verification from "./verification-model.js";

// One user has one profile; a profile has up to 4 photos.
User.hasOne(Profile, { foreignKey: "userId", as: "profile" });
Profile.belongsTo(User, { foreignKey: "userId", as: "user" });

Profile.hasMany(ProfilePhoto, { foreignKey: "profileId", as: "photos", onDelete: "CASCADE" });
ProfilePhoto.belongsTo(Profile, { foreignKey: "profileId", as: "profile" });

// One user has one set of accommodation preferences.
User.hasOne(AccommodationPreference, { foreignKey: "userId", as: "accommodationPreference" });
AccommodationPreference.belongsTo(User, { foreignKey: "userId", as: "user" });

// One user has one lifestyle questionnaire.
User.hasOne(LifestylePreference, { foreignKey: "userId", as: "lifestylePreference" });
LifestylePreference.belongsTo(User, { foreignKey: "userId", as: "user" });

// A Room Haver can own many listings; each listing has many images.
User.hasMany(Accommodation, { foreignKey: "userId", as: "accommodations" });
Accommodation.belongsTo(User, { foreignKey: "userId", as: "owner" });

Accommodation.hasMany(AccommodationImage, {
  foreignKey: "accommodationId",
  as: "images",
  onDelete: "CASCADE",
});
AccommodationImage.belongsTo(Accommodation, { foreignKey: "accommodationId", as: "accommodation" });

// Verification submission association
User.hasMany(Verification, {
  foreignKey: "userId",
  as: "verifications",
});

Verification.belongsTo(User, {
  foreignKey: "userId",
  as: "submittedBy",
});

// Verification reviewer association
User.hasMany(Verification, {
  foreignKey: "reviewedBy",
  as: "reviewedVerifications",
});

Verification.belongsTo(User, {
  foreignKey: "reviewedBy",
  as: "reviewer",
});

export {
  User,
  Profile,
  ProfilePhoto,
  AccommodationPreference,
  LifestylePreference,
  Accommodation,
  AccommodationImage,
  Verification,
};
