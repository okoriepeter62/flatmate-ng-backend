/**
 * Allowed Values and Limits
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Single source of truth for the allowed values and limits used by
 * profiles, preferences, lifestyle, accommodations and verifications.
 *
 * Share this file with Person 3 (matching) and the web/mobile developers so
 * the database, the API and both frontends use identical values.
 */

// Launch city (contract section 22). Add more cities here when the platform expands.
export const ALLOWED_CITIES = ["Lagos"];

export const GENDERS = ["MALE", "FEMALE"];
export const PREFERRED_GENDERS = ["MALE", "FEMALE", "ANY"];
export const RELIGIONS = ["CHRISTIANITY", "ISLAM", "TRADITIONAL", "OTHER"];
export const ACCOMMODATION_TYPES = ["FLAT", "SELF_CONTAINED", "SHARED_APARTMENT", "ROOM"];

// The contract only gives examples for these fields, so the full lists below are an
// assumption that must be confirmed with the team. They are stored as plain text in
// the database, so changing this list never needs a migration.
export const LIFESTYLE_OPTIONS = {
  cleanliness: ["VERY_CLEAN", "CLEAN", "MODERATE", "RELAXED"],
  noiseTolerance: ["LOW", "MODERATE", "HIGH"],
  visitors: ["NEVER", "RARELY", "OCCASIONAL", "FREQUENT"],
  smoking: ["NO", "OCCASIONALLY", "YES"],
  pets: ["NO", "YES"],
  privacyPreference: ["LOW", "MODERATE", "HIGH"],
  cookingHabits: ["NEVER", "OCCASIONAL", "FREQUENT"],
  kitchenHabits: ["CLEANS_AFTER_USE", "CLEANS_LATER", "NEEDS_REMINDING"],
  workSchedule: ["DAY", "NIGHT", "FLEXIBLE", "REMOTE"],
  sleepTime: ["EARLY", "NIGHT", "LATE_NIGHT"],
};

export const VERIFICATION_TYPES = ["IDENTITY", "WORKPLACE"];
export const VERIFICATION_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

// ASSUMPTION: the contract does not list document types. Confirm with the PM.
export const DOCUMENT_TYPES = {
  IDENTITY: ["NIN", "INTERNATIONAL_PASSPORT", "DRIVERS_LICENSE", "VOTERS_CARD"],
  WORKPLACE: ["STAFF_ID_CARD", "EMPLOYMENT_LETTER", "PAYSLIP"],
};

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const DOCUMENT_MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];

export const LIMITS = {
  BIO_MAX_LENGTH: 300, // contract section 5
  MAX_PROFILE_PHOTOS: 4, // contract section 5
  MAX_ACCOMMODATION_IMAGES: 8, // ASSUMPTION: the contract gives no limit
  MIN_USER_AGE: 18, // ASSUMPTION
  MAX_USER_AGE: 100,
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  VERIFICATION_SUBMISSIONS_PER_HOUR: 5,
};
