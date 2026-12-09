/**
 * Database Error Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Recognises Sequelize errors so services can return a friendly
 * message instead of a generic "unexpected error".
 */

export const isUniqueConstraintError = (error) => error?.name === "SequelizeUniqueConstraintError";
