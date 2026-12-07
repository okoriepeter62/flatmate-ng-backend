/**
 * File Signature Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Checks the real type of an uploaded file from its first bytes.
 * The type sent by the browser can be faked, the file's bytes cannot.
 */

import AppError from "./app-error.js";

export const detectMimeType = (buffer) => {
  if (!buffer || buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.subarray(0, 8).equals(pngSignature)) {
    return "image/png";
  }

  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
};

// Returns the detected type of every file, or throws a 400 error.
export const assertFileSignatures = (files, allowedMimeTypes) =>
  files.map((file) => {
    const detectedType = detectMimeType(file.buffer);

    if (!detectedType || !allowedMimeTypes.includes(detectedType)) {
      throw new AppError(`"${file.originalname}" is not an allowed file type.`, 400);
    }

    return detectedType;
  });
