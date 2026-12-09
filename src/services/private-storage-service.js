/**
 * Private Storage Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Stores identity and workplace documents privately
 * (contract sections 9 and 17).
 *
 * Rules:
 * - Files are saved OUTSIDE any publicly served folder. Never add this folder
 *   to express.static().
 * - Only an opaque "storage key" is saved in PostgreSQL, never a URL.
 * - Person 4 (admin review) reads files with createPrivateReadStream(), behind
 *   an ADMIN-only route.
 *
 * To move to a private S3/R2 bucket later, keep these three function names and
 * change only what is inside them.
 */

import fs from "node:fs";
import fsPromises from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const STORAGE_ROOT = path.resolve(
  process.env.PRIVATE_STORAGE_DIR || path.join(process.cwd(), "storage", "private"),
);

const FILE_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "application/pdf": ".pdf",
};

// Turns a storage key into a full path and blocks "../" tricks.
const resolveStorageKey = (storageKey) => {
  const fullPath = path.resolve(STORAGE_ROOT, storageKey);

  if (!fullPath.startsWith(STORAGE_ROOT + path.sep)) {
    throw new Error("Invalid storage key.");
  }

  return fullPath;
};

export const savePrivateFile = async ({ buffer, mimeType, folder }) => {
  const directory = resolveStorageKey(folder);
  await fsPromises.mkdir(directory, { recursive: true, mode: 0o700 });

  const filename = `${crypto.randomUUID()}${FILE_EXTENSIONS[mimeType] || ""}`;
  await fsPromises.writeFile(path.join(directory, filename), buffer, { mode: 0o600 });

  return `${folder}/${filename}`;
};

export const deletePrivateFile = async (storageKey) => {
  try {
    await fsPromises.unlink(resolveStorageKey(storageKey));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Private file clean-up failed:", error.message);
    }
  }
};

export const createPrivateReadStream = (storageKey) =>
  fs.createReadStream(resolveStorageKey(storageKey));
