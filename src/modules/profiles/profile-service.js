/**
 * Profile Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Business logic for user profiles and profile photos.
 */

import AppError from "../../utils/app-error.js";
import { calculateAge } from "../../utils/date-util.js";
import { pickFields, assertHasFields } from "../../utils/object-util.js";
import { isUniqueConstraintError } from "../../utils/db-error-util.js";
import { assertFileSignatures } from "../../utils/file-signature-util.js";
import { IMAGE_MIME_TYPES, LIMITS } from "../../constants/options.js";
import { uploadImageBuffer, deleteImage } from "../../services/cloudinary-service.js";
import { Profile, ProfilePhoto, Verification } from "../../models/person2-associations.js";

// Only these fields can ever be written from a request.
const PROFILE_FIELDS = ["fullName", "dateOfBirth", "gender", "religion", "bio", "city", "phone"];

const withPhotos = {
  include: [{ model: ProfilePhoto, as: "photos" }],
  order: [[{ model: ProfilePhoto, as: "photos" }, "position", "ASC"]],
};

const formatPhotos = (photos = []) =>
  [...photos]
    .sort((a, b) => a.position - b.position)
    .map((photo) => ({ id: photo.id, url: photo.url }));

// What the owner sees on their own profile.
const formatOwnProfile = (profile) => ({
  id: profile.id,
  userId: profile.userId,
  fullName: profile.fullName,
  dateOfBirth: profile.dateOfBirth,
  age: calculateAge(profile.dateOfBirth),
  gender: profile.gender,
  religion: profile.religion,
  bio: profile.bio,
  city: profile.city,
  phone: profile.phone,
  profilePhotos: formatPhotos(profile.photos),
  createdAt: profile.createdAt,
  updatedAt: profile.updatedAt,
});

// What OTHER users see. A strict whitelist: no phone, no date of birth, no email.
// Contact details are only released after a mutual match (Person 3).
const formatPublicProfile = (profile, verifiedTypes) => ({
  userId: profile.userId,
  fullName: profile.fullName,
  age: calculateAge(profile.dateOfBirth),
  gender: profile.gender,
  religion: profile.religion,
  bio: profile.bio,
  city: profile.city,
  profilePhotos: formatPhotos(profile.photos),
  verified: {
    identity: verifiedTypes.includes("IDENTITY"),
    workplace: verifiedTypes.includes("WORKPLACE"),
  },
});

const findProfileByUserId = (userId) => Profile.findOne({ where: { userId }, ...withPhotos });

export const createProfile = async (userId, data) => {
  const existingProfile = await Profile.findOne({ where: { userId } });

  if (existingProfile) {
    throw new AppError("Profile already exists. Use PATCH /api/profiles/me to update it.", 409);
  }

  try {
    await Profile.create({ ...pickFields(data, PROFILE_FIELDS), userId });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new AppError("Profile already exists.", 409);
    }

    throw error;
  }

  return formatOwnProfile(await findProfileByUserId(userId));
};

export const getMyProfile = async (userId) => {
  const profile = await findProfileByUserId(userId);

  if (!profile) {
    throw new AppError("Profile not found. Please create your profile first.", 404);
  }

  return formatOwnProfile(profile);
};

export const updateMyProfile = async (userId, data) => {
  const updates = pickFields(data, PROFILE_FIELDS);
  assertHasFields(updates);

  const profile = await Profile.findOne({ where: { userId } });

  if (!profile) {
    throw new AppError("Profile not found. Please create your profile first.", 404);
  }

  await profile.update(updates);

  return formatOwnProfile(await findProfileByUserId(userId));
};

export const getPublicProfile = async (targetUserId) => {
  const profile = await findProfileByUserId(targetUserId);

  if (!profile) {
    throw new AppError("User profile not found.", 404);
  }

  // Only APPROVED verifications count, and only as true/false badges.
  const approved = await Verification.findAll({
    where: { userId: targetUserId, status: "APPROVED" },
    attributes: ["verificationType"],
  });

  return formatPublicProfile(
    profile,
    approved.map((item) => item.verificationType),
  );
};

export const addProfilePhotos = async (userId, files) => {
  if (!files || files.length === 0) {
    throw new AppError('Please upload at least one photo in the "photos" field.', 400);
  }

  const profile = await Profile.findOne({ where: { userId } });

  if (!profile) {
    throw new AppError("Please create your profile before uploading photos.", 404);
  }

  const existingCount = await ProfilePhoto.count({ where: { profileId: profile.id } });
  const remaining = LIMITS.MAX_PROFILE_PHOTOS - existingCount;

  if (files.length > remaining) {
    throw new AppError(
      `You can have at most ${LIMITS.MAX_PROFILE_PHOTOS} profile photos. You can add ${Math.max(remaining, 0)} more.`,
      400,
    );
  }

  assertFileSignatures(files, IMAGE_MIME_TYPES);

  const uploaded = [];

  try {
    for (const file of files) {
      uploaded.push(await uploadImageBuffer(file.buffer, `flatmate-ng/profiles/${userId}`));
    }

    await ProfilePhoto.bulkCreate(
      uploaded.map((item, index) => ({
        profileId: profile.id,
        url: item.url,
        publicId: item.publicId,
        position: existingCount + index,
      })),
    );
  } catch (error) {
    // Do not leave orphaned files on Cloudinary if anything failed.
    await Promise.all(uploaded.map((item) => deleteImage(item.publicId)));
    throw error;
  }

  const updated = await findProfileByUserId(userId);

  return { profilePhotos: formatPhotos(updated.photos) };
};

export const deleteProfilePhoto = async (userId, photoId) => {
  const profile = await Profile.findOne({ where: { userId } });

  if (!profile) {
    throw new AppError("Profile not found.", 404);
  }

  // Searching by profileId also proves the photo belongs to this user.
  const photo = await ProfilePhoto.findOne({ where: { id: photoId, profileId: profile.id } });

  if (!photo) {
    throw new AppError("Profile photo not found.", 404);
  }

  await photo.destroy();
  await deleteImage(photo.publicId);

  const updated = await findProfileByUserId(userId);

  return { profilePhotos: formatPhotos(updated.photos) };
};
