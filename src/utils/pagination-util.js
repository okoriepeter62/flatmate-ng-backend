/**
 * Pagination Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Reads ?page= and ?limit= safely and builds the pagination
 * object described in contract section 18.
 */

export const parsePagination = (query = {}) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 10, 1), 50);

  return { page, limit, offset: (page - 1) * limit };
};

export const buildPagination = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
