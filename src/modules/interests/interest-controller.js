
import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";
import {
  sendInterest,
  passUser,
  getSentInterests,
  getReceivedInterests,
} from "./interest-service.js";

export const expressInterest = asyncHandler(async (req, res) => {
  const result = await sendInterest(req.user.id, req.params.userId);

  return sendSuccess(res, {
    statusCode: 201,
    message: result.isMutual
      ? "It's a mutual interest!"
      : "Interest sent successfully.",
    data: result,
  });
});

export const passOnUser = asyncHandler(async (req, res) => {
  const result = await passUser(req.user.id, req.params.userId);

  return sendSuccess(res, {
    statusCode: 201,
    message: "User passed successfully.",
    data: result,
  });
});

export const getSent = asyncHandler(async (req, res) => {
  const interests = await getSentInterests(req.user.id);

  return sendSuccess(res, {
    message: "Sent interests retrieved successfully.",
    data: { interests },
  });
});

export const getReceived = asyncHandler(async (req, res) => {
  const interests = await getReceivedInterests(req.user.id);

  return sendSuccess(res, {
    message: "Received interests retrieved successfully.",
    data: { interests },
  });
});