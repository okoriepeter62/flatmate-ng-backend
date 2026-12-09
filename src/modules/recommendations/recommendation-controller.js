
import asyncHandler from "../../utils/async-handler.js";
import { sendSuccess } from "../../utils/api-response.js";
import { getRecommendations } from "./recommendation-service.js";

export const listRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await getRecommendations(
    req.user.id,
    req.query.limit,
  );

  return sendSuccess(res, {
    message: "Recommendations retrieved successfully.",
    data: { recommendations },
  });
});
