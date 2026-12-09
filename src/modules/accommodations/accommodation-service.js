/**
 * Accommodation Service
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Business logic for accommodation listings and their images.
 */

import AppError from "../../utils/app-error.js";
import { pickFields, assertHasFields } from "../../utils/object-util.js";
import { assertFileSignatures } from "../../utils/file-signature-util.js";
import { parsePagination, buildPagination } from "../../utils/pagination-util.js";
import { IMAGE_MIME_TYPES, LIMITS } from "../../constants/options.js";
import { uploadImageBuffer, deleteImage } from "../../services/cloudinary-service.js";
import { Accommodation, AccommodationImage, User } from "../../models/person2-associations.js";

const ACCOMMODATION_FIELDS = [
  "title",
  "description",
  "city",
  "location",
  "accommodationType",
  "totalRent",
  "rentContribution",
  "availableRooms",
  "availableFrom",
  "genderPreference",
];

const imagesInclude = { model: AccommodationImage, as: "images" };
const imagesOrder = [[{ model: AccommodationImage, as: "images" }, "createdAt", "ASC"]];

const formatAccommodation = (accommodation) => ({
  id: accommodation.id,
  userId: accommodation.userId,
  title: accommodation.title,
  description: accommodation.description,
  city: accommodation.city,
  location: accommodation.location,
  accommodationType: accommodation.accommodationType,
  totalRent: accommodation.totalRent,
  rentContribution: accommodation.rentContribution,
  currency: "NGN",
  availableRooms: accommodation.availableRooms,
  availableFrom: accommodation.availableFrom,
  genderPreference: accommodation.genderPreference,
  status: accommodation.status,
  images: (accommodation.images ?? []).map((image) => ({ id: image.id, url: image.url })),
  // Only the owner's id and name. Never email or phone.
  ...(accommodation.owner && {
    owner: { id: accommodation.owner.id, fullName: accommodation.owner.fullName },
  }),
  createdAt: accommodation.createdAt,
  updatedAt: accommodation.updatedAt,
});

const assertRentIsValid = (values) => {
  if (
    values.totalRent != null &&
    values.rentContribution != null &&
    values.rentContribution > values.totalRent
  ) {
    throw new AppError("Rent contribution cannot be greater than the total rent.", 400);
  }
};

// Ownership check used by every owner-only action.
const findOwnedAccommodation = async (accommodationId, userId, options = {}) => {
  const accommodation = await Accommodation.findByPk(accommodationId, options);

  if (!accommodation) {
    throw new AppError("Accommodation not found.", 404);
  }

  if (accommodation.userId !== userId) {
    throw new AppError("You are not authorized to modify this accommodation.", 403);
  }

  return accommodation;
};

export const createAccommodation = async (userId, data) => {
  const values = pickFields(data, ACCOMMODATION_FIELDS);
  assertRentIsValid(values);

  const created = await Accommodation.create({ ...values, userId });

  // Reload so the response has the database defaults (status, genderPreference).
  const accommodation = await Accommodation.findByPk(created.id, {
    include: [imagesInclude],
    order: imagesOrder,
  });

  return formatAccommodation(accommodation);
};

export const getMyAccommodations = async (userId, query) => {
  const { page, limit, offset } = parsePagination(query);

  const { count, rows } = await Accommodation.findAndCountAll({
    where: { userId },
    include: [imagesInclude],
    order: [["createdAt", "DESC"], ...imagesOrder],
    limit,
    offset,
    distinct: true, // counts listings, not listing-image rows
  });

  return {
    accommodations: rows.map(formatAccommodation),
    total: count,
    pagination: buildPagination({ page, limit, total: count }),
  };
};

export const getAccommodationById = async (accommodationId) => {
  const accommodation = await Accommodation.findByPk(accommodationId, {
    include: [imagesInclude, { model: User, as: "owner", attributes: ["id", "fullName"] }],
    order: imagesOrder,
  });

  if (!accommodation) {
    throw new AppError("Accommodation not found.", 404);
  }

  return formatAccommodation(accommodation);
};

export const updateAccommodation = async (userId, accommodationId, data) => {
  const updates = pickFields(data, ACCOMMODATION_FIELDS);
  assertHasFields(updates);

  const accommodation = await findOwnedAccommodation(accommodationId, userId);

  // A partial update can still break the rent rule, so check the merged values.
  assertRentIsValid({ ...accommodation.get({ plain: true }), ...updates });

  await accommodation.update(updates);

  const updated = await Accommodation.findByPk(accommodationId, {
    include: [imagesInclude],
    order: imagesOrder,
  });

  return formatAccommodation(updated);
};

export const deleteAccommodation = async (userId, accommodationId) => {
  const accommodation = await findOwnedAccommodation(accommodationId, userId, {
    include: [imagesInclude],
  });

  const publicIds = accommodation.images.map((image) => image.publicId);

  await accommodation.destroy(); // image rows are removed by the database (ON DELETE CASCADE)
  await Promise.all(publicIds.map((publicId) => deleteImage(publicId)));
};

export const addAccommodationImages = async (userId, accommodationId, files) => {
  if (!files || files.length === 0) {
    throw new AppError('Please upload at least one image in the "images" field.', 400);
  }

  const accommodation = await findOwnedAccommodation(accommodationId, userId);

  const existingCount = await AccommodationImage.count({ where: { accommodationId } });
  const remaining = LIMITS.MAX_ACCOMMODATION_IMAGES - existingCount;

  if (files.length > remaining) {
    throw new AppError(
      `A listing can have at most ${LIMITS.MAX_ACCOMMODATION_IMAGES} images. This one has ${existingCount} and can take ${Math.max(remaining, 0)} more.`,
      400,
    );
  }

  assertFileSignatures(files, IMAGE_MIME_TYPES);

  const uploaded = [];

  try {
    for (const file of files) {
      uploaded.push(
        await uploadImageBuffer(file.buffer, `flatmate-ng/accommodations/${accommodation.id}`),
      );
    }

    const created = await AccommodationImage.bulkCreate(
      uploaded.map((item) => ({
        accommodationId: accommodation.id,
        url: item.url,
        publicId: item.publicId,
      })),
    );

    return { images: created.map((image) => ({ id: image.id, url: image.url })) };
  } catch (error) {
    await Promise.all(uploaded.map((item) => deleteImage(item.publicId)));
    throw error;
  }
};

export const deleteAccommodationImage = async (userId, accommodationId, imageId) => {
  await findOwnedAccommodation(accommodationId, userId);

  // Searching by accommodationId also proves the image belongs to this listing.
  const image = await AccommodationImage.findOne({ where: { id: imageId, accommodationId } });

  if (!image) {
    throw new AppError("Accommodation image not found.", 404);
  }

  await image.destroy();
  await deleteImage(image.publicId);
};
