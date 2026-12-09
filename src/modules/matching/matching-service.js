import { Op } from "sequelize";
import { Match, User } from "../../models/associations.js";
import AppError from "../../utils/app-error.js";

export const getMatches = async (userId) => {
  return Match.findAll({
    where: {
      status: "ACTIVE",
      [Op.or]: [{ userOneId: userId }, { userTwoId: userId }],
    },
    include: [
      {
        model: User,
        as: "userOne",
        attributes: ["id", "fullName"],
      },
      {
        model: User,
        as: "userTwo",
        attributes: ["id", "fullName"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

export const getMatchById = async (matchId, userId) => {
  const match = await Match.findByPk(matchId, {
    include: [
      { model: User, as: "userOne", attributes: ["id", "fullName"] },
      { model: User, as: "userTwo", attributes: ["id", "fullName"] },
    ],
  });

  if (!match || (match.userOneId !== userId && match.userTwoId !== userId)) {
    throw new AppError("Match not found.", 404);
  }

  return match;
};

export const getMatchContact = async (matchId, userId) => {
  const match = await Match.findByPk(matchId);

  if (
    !match ||
    match.status !== "ACTIVE" ||
    (match.userOneId !== userId && match.userTwoId !== userId)
  ) {
    throw new AppError("Active match not found.", 404);
  }

  const otherUserId = match.userOneId === userId ? match.userTwoId : match.userOneId;

  const contact = await User.findByPk(otherUserId, {
    attributes: ["id", "fullName", "email", "phone"],
  });

  if (!contact) {
    throw new AppError("Matched user account not found.", 404);
  }

  return contact;
};
