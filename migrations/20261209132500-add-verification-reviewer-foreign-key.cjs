"use strict";

/**
 * Migration: Add reviewer foreign key to Verifications
 * Purpose: Connect reviewedBy to the Users table.
 */

module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint("Verifications", {
      fields: ["reviewedBy"],
      type: "foreign key",
      name: "fk_verifications_reviewed_by_users",
      references: {
        table: "Users",
        field: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint(
      "Verifications",
      "fk_verifications_reviewed_by_users"
    );
  },
};
