/**
 * Upload Middleware
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Receives uploaded files (multipart/form-data) into memory.
 * Nothing is written to disk here. Controllers/services decide where each
 * file goes: Cloudinary for photos, private storage for verification documents.
 */

import multer from "multer";

import AppError from "../utils/app-error.js";
import { IMAGE_MIME_TYPES, DOCUMENT_MIME_TYPES, LIMITS } from "../constants/options.js";

const storage = multer.memoryStorage();

const createFileFilter = (allowedMimeTypes, label) => (req, file, callback) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    return callback(null, true);
  }

  return callback(new AppError(`Only ${label} files are allowed.`, 400));
};

const imageUploader = multer({
  storage,
  limits: { fileSize: LIMITS.MAX_FILE_SIZE_BYTES, files: LIMITS.MAX_ACCOMMODATION_IMAGES },
  fileFilter: createFileFilter(IMAGE_MIME_TYPES, "JPEG, PNG or WebP image"),
});

const documentUploader = multer({
  storage,
  limits: { fileSize: LIMITS.MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter: createFileFilter(DOCUMENT_MIME_TYPES, "JPEG, PNG or PDF"),
});

// Converts multer's own errors into the project's standard AppError.
const handleUpload = (uploader) => (req, res, next) => {
  uploader(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const messages = {
        LIMIT_FILE_SIZE: `File is too large. The maximum size is ${LIMITS.MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB.`,
        LIMIT_FILE_COUNT: "Too many files were uploaded.",
        LIMIT_UNEXPECTED_FILE: "Too many files, or the file was sent in the wrong field.",
      };

      return next(new AppError(messages[error.code] || "File upload failed.", 400));
    }

    return next(error);
  });
};

export const uploadProfilePhotos = handleUpload(
  imageUploader.array("photos", LIMITS.MAX_PROFILE_PHOTOS),
);

export const uploadAccommodationImages = handleUpload(
  imageUploader.array("images", LIMITS.MAX_ACCOMMODATION_IMAGES),
);

export const uploadVerificationDocument = handleUpload(documentUploader.single("document"));
