/**
 * Verification Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Business logic for submitting identity/workplace documents and
 * checking their status. Admin review is handled by Person 4.
 *
 * Documents are stored PRIVATELY and are never returned or linked publicly.
 */

import { Op } from "sequelize";

import AppError from "../../utils/app-error.js";
import { assertFileSignatures } from "../../utils/file-signature-util.js";
import { DOCUMENT_MIME_TYPES } from "../../constants/options.js";
import { savePrivateFile, deletePrivateFile } from "../../services/private-storage-service.js";
import { Verification } from "../../models/person2-associations.js";

// A strict whitelist. storageKey, mimeType and file details are never returned.
const formatVerification = (verification) => ({
  id: verification.id,
  verificationType: verification.verificationType,
  documentType: verification.documentType,
  status: verification.status,
  adminComment: verification.status === "REJECTED" ? verification.adminComment : null,
  submittedAt: verification.createdAt,
  reviewedAt: verification.reviewedAt,
});

export const submitVerification = async (userId, { verificationType, documentType }, file) => {
  if (!file) {
    throw new AppError('Please upload your document in the "document" field.', 400);
  }

  // Check the file's real type from its bytes, not the type the browser claims.
  const [mimeType] = assertFileSignatures([file], DOCUMENT_MIME_TYPES);

  // One PENDING or APPROVED request per type. After a rejection the user may resubmit.
  const openRequest = await Verification.findOne({
    where: { userId, verificationType, status: { [Op.in]: ["PENDING", "APPROVED"] } },
  });

  if (openRequest) {
    const label = verificationType.toLowerCase();

    throw new AppError(
      openRequest.status === "PENDING"
        ? `Your ${label} verification is already awaiting review.`
        : `Your ${label} verification has already been approved.`,
      409,
    );
  }

  const storageKey = await savePrivateFile({
    buffer: file.buffer,
    mimeType,
    folder: `verifications/${userId}`,
  });

  try {
    const verification = await Verification.create({
      userId,
      verificationType,
      documentType,
      storageKey,
      originalName: file.originalname.slice(0, 255),
      mimeType,
      sizeBytes: file.size,
    });

    return formatVerification(verification);
  } catch (error) {
    // Never leave an orphaned sensitive file behind.
    await deletePrivateFile(storageKey);
    throw error;
  }
};

export const getMyVerifications = async (userId) => {
  const records = await Verification.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });

  if (records.length === 0) {
    return { verificationType: null, status: "NOT_SUBMITTED", verifications: [], total: 0 };
  }

  const verifications = records.map(formatVerification);
  const [latest] = verifications;

  // The top-level fields describe the most recent submission (contract section 9).
  // The list holds the full history, newest first.
  return {
    verificationType: latest.verificationType,
    status: latest.status,
    adminComment: latest.adminComment,
    verifications,
    total: verifications.length,
  };
};
