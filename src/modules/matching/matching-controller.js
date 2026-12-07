
import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";
import {
  getMatches,
  getMatchById,
  getMatchContact,
} from "./matching-service.js";

export const listMatches = asyncHandler(async (req, res) => {
  const matches = await getMatches(req.user.id);

  return sendSuccess(res, {
    message: "Matches retrieved successfully.",
    data: { matches },
  });
});

export const viewMatch = asyncHandler(async (req, res) => {
  const match = await getMatchById(req.params.matchId, req.user.id);

  return sendSuccess(res, {
    message: "Match retrieved successfully.",
    data: { match },
  });
});

export const viewMatchContact = asyncHandler(async (req, res) => {
  const contact = await getMatchContact(req.params.matchId, req.user.id);

  return sendSuccess(res, {
    message: "Match contact retrieved successfully.",
    data: { contact },
  });
});
