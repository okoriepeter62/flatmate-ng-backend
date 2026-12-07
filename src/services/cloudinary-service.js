/**
 * Cloudinary Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Stores profile photos and accommodation photos on Cloudinary
 * (contract section 17).
 *
 * Required .env values:
 * CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
 */

import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

import AppError from "../utils/app-error.js";

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const uploadImageBuffer = (buffer, folder) => {
  if (!isCloudinaryConfigured()) {
    throw new AppError("Image storage is not configured yet. Please try again later.", 503);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        return resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );

    stream.end(buffer);
  });
};

// Best effort: a failed clean-up must never break the response sent to the user.
export const deleteImage = async (publicId) => {
  if (!isCloudinaryConfigured() || !publicId) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Cloudinary clean-up failed for ${publicId}:`, error.message);
  }
};
