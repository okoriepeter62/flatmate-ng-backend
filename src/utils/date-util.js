/**
 * Date Utilities
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Helpers for date-only values ("YYYY-MM-DD") and age calculation.
 */

// True only for real calendar dates in YYYY-MM-DD format (rejects 2027-02-31).
export const isRealDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

const toISODate = (value) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);

export const calculateAge = (dateOfBirth, now = new Date()) => {
  const birth = new Date(`${toISODate(dateOfBirth)}T00:00:00.000Z`);

  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const monthDifference = now.getUTCMonth() - birth.getUTCMonth();

  if (monthDifference < 0 || (monthDifference === 0 && now.getUTCDate() < birth.getUTCDate())) {
    age -= 1;
  }

  return age;
};
