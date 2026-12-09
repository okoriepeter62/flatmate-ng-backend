import { Interest, User, Match } from "../../models/associations.js";
import AppError from "../../utils/app-error.js";

export const sendInterest = async (senderId, receiverId) => {
  if (senderId === receiverId) {
    throw new AppError("You cannot send interest to yourself.", 400);
  }

  const receiver = await User.findByPk(receiverId);

  if (!receiver || receiver.status !== "ACTIVE") {
    throw new AppError("User not found or unavailable.", 404);
  }

  const existingInterest = await Interest.findOne({
    where: { senderId, receiverId },
  });

  if (existingInterest) {
    throw new AppError("You have already interacted with this user.", 409);
  }

  const interest = await Interest.create({
    senderId,
    receiverId,
    status: "INTERESTED",
  });

  const mutualInterest = await Interest.findOne({
    where: {
      senderId: receiverId,
      receiverId: senderId,
      status: "INTERESTED",
    },
  });

  let match = null;

  if (mutualInterest) {
    const [userOneId, userTwoId] = [senderId, receiverId].sort();

    match = await Match.findOne({
      where: { userOneId, userTwoId },
    });

    if (!match) {
      match = await Match.create({
        userOneId,
        userTwoId,
        status: "ACTIVE",
      });
    }
  }

  return {
    interest,
    isMutual: Boolean(mutualInterest),
    match,
  };

  return {
    interest,
    isMutual: Boolean(mutualInterest),
  };
};

export const passUser = async (senderId, receiverId) => {
  if (senderId === receiverId) {
    throw new AppError("You cannot pass on yourself.", 400);
  }

  const receiver = await User.findByPk(receiverId);

  if (!receiver || receiver.status !== "ACTIVE") {
    throw new AppError("User not found or unavailable.", 404);
  }

  const existingInterest = await Interest.findOne({
    where: { senderId, receiverId },
  });

  if (existingInterest) {
    throw new AppError("You have already interacted with this user.", 409);
  }

  return Interest.create({
    senderId,
    receiverId,
    status: "PASSED",
  });
};

export const getSentInterests = async (userId) => {
  return Interest.findAll({
    where: { senderId: userId },
    include: [
      {
        model: User,
        as: "receiver",
        attributes: ["id", "fullName", "role"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

export const getReceivedInterests = async (userId) => {
  return Interest.findAll({
    where: { receiverId: userId },
    include: [
      {
        model: User,
        as: "sender",
        attributes: ["id", "fullName", "role"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};
