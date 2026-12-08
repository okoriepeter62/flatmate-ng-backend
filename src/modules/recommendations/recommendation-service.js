
import { Op } from "sequelize";
import "../../models/associations.js";

import {
  User,
  Profile,
  AccommodationPreference,
  LifestylePreference,
} from "../../models/person2-associations.js";

const lifestyleFields = [
  "cleanliness",
  "noiseTolerance",
  "visitors",
  "smoking",
  "pets",
  "paysBillsOnTime",
  "privacyPreference",
  "cookingHabits",
  "kitchenHabits",
  "workSchedule",
  "sleepTime",
];

const calculateLifestyleScore = (first, second) => {
  let points = 0;

  for (const field of lifestyleFields) {
    if (first[field] === second[field]) {
      points += 1;
    } else if (
      field === "workSchedule" &&
      (first[field] === "FLEXIBLE" || second[field] === "FLEXIBLE")
    ) {
      points += 0.5;
    }
  }

  return Math.round((points / lifestyleFields.length) * 100);
};

const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

const isGenderCompatible = (preferredGender, gender) =>
  preferredGender === "ANY" || preferredGender === gender;

const isAgeCompatible = (preference, age) => {
  if (preference.minAge !== null && age < preference.minAge) return false;
  if (preference.maxAge !== null && age > preference.maxAge) return false;
  return true;
};

const isBudgetCompatible = (first, second) =>
  first.minBudget <= second.maxBudget &&
  second.minBudget <= first.maxBudget;

const isMoveInCompatible = (first, second) => {
  const firstDate = new Date(first.moveInDate);
  const secondDate = new Date(second.moveInDate);

  const difference =
    Math.abs(firstDate - secondDate) / (1000 * 60 * 60 * 24);

  return (
    difference <=
    first.moveInFlexibilityDays + second.moveInFlexibilityDays
  );
};

const locationsOverlap = (first, second) => {
  const firstLocations = (first.preferredLocations || []).map((item) =>
    item.toLowerCase().trim()
  );

  const secondLocations = (second.preferredLocations || []).map((item) =>
    item.toLowerCase().trim()
  );

  if (!firstLocations.length || !secondLocations.length) return true;

  return firstLocations.some((location) =>
    secondLocations.includes(location)
  );
};

const isAccommodationTypeCompatible = (first, second) => {
  const compatibleTypes = {
    FLAT: ["FLAT", "SHARED_APARTMENT"],
    SHARED_APARTMENT: ["FLAT", "SHARED_APARTMENT"],
    ROOM: ["ROOM"],
    SELF_CONTAINED: ["SELF_CONTAINED"],
  };

  return (compatibleTypes[first] || [first]).includes(second);
};

const isEligible = (current, candidate) => {
  const currentAge = calculateAge(current.profile.dateOfBirth);
  const candidateAge = calculateAge(candidate.profile.dateOfBirth);

  const currentPreference = current.accommodationPreference;
  const candidatePreference = candidate.accommodationPreference;

  if (
    currentPreference.preferredCity.toLowerCase() !==
      candidate.profile.city.toLowerCase() ||
    candidatePreference.preferredCity.toLowerCase() !==
      current.profile.city.toLowerCase()
  ) return false;

  if (
    !isGenderCompatible(
      currentPreference.preferredGender,
      candidate.profile.gender
    ) ||
    !isGenderCompatible(
      candidatePreference.preferredGender,
      current.profile.gender
    )
  ) return false;

  if (
    !isAgeCompatible(currentPreference, candidateAge) ||
    !isAgeCompatible(candidatePreference, currentAge)
  ) return false;

  if (
    currentPreference.preferredReligion &&
    currentPreference.preferredReligion !== candidate.profile.religion
  ) return false;

  if (
    candidatePreference.preferredReligion &&
    candidatePreference.preferredReligion !== current.profile.religion
  ) return false;

  if (!isBudgetCompatible(currentPreference, candidatePreference)) {
    return false;
  }

  if (
    !isAccommodationTypeCompatible(
      currentPreference.accommodationType,
      candidatePreference.accommodationType
    ) ||
    !isAccommodationTypeCompatible(
      candidatePreference.accommodationType,
      currentPreference.accommodationType
    )
  ) return false;

  if (!locationsOverlap(currentPreference, candidatePreference)) {
    return false;
  }

  if (!isMoveInCompatible(currentPreference, candidatePreference)) {
    return false;
  }

  return true;
};

export const getRecommendations = async (userId, requestedLimit = 10) => {
  const limit = Math.min(Math.max(Number(requestedLimit) || 10, 1), 50);

  const currentUser = await User.findByPk(userId, {
    include: [
      { model: Profile, as: "profile" },
      {
        model: AccommodationPreference,
        as: "accommodationPreference",
      },
      {
        model: LifestylePreference,
        as: "lifestylePreference",
      },
    ],
  });

  if (
    !currentUser ||
    currentUser.status !== "ACTIVE" ||
    !currentUser.profile ||
    !currentUser.accommodationPreference ||
    !currentUser.lifestylePreference
  ) {
    return [];
  }

  const candidates = await User.findAll({
    where: {
      id: { [Op.ne]: userId },
      status: "ACTIVE",
      role: currentUser.role === "ROOM_SEEKER" ? "ROOM_SEEKER" : "ROOM_HAVER",
    },
    include: [
      { model: Profile, as: "profile", required: true },
      {
        model: AccommodationPreference,
        as: "accommodationPreference",
        required: true,
      },
      {
        model: LifestylePreference,
        as: "lifestylePreference",
        required: true,
      },
    ],
  });

  return candidates
    .filter((candidate) => isEligible(currentUser, candidate))
    .map((candidate) => ({
      user: {
        id: candidate.id,
        fullName: candidate.profile.fullName,
        city: candidate.profile.city,
        gender: candidate.profile.gender,
        bio: candidate.profile.bio,
      },
      compatibilityScore: calculateLifestyleScore(
        currentUser.lifestylePreference,
        candidate.lifestylePreference
      ),
    }))
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
    .slice(0, limit);
};
