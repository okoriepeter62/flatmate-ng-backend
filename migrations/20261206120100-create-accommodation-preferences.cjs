"use strict";

/**
 * Migration: AccommodationPreferences
 * Developer: Person 2
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AccommodationPreferences", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      preferredCity: { type: Sequelize.STRING(60), allowNull: false },
      preferredLocations: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        allowNull: false,
        defaultValue: [],
      },
      minBudget: { type: Sequelize.INTEGER, allowNull: false },
      maxBudget: { type: Sequelize.INTEGER, allowNull: false },
      accommodationType: { type: Sequelize.STRING(30), allowNull: false },
      moveInDate: { type: Sequelize.DATEONLY, allowNull: false },
      moveInFlexibilityDays: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      preferredGender: { type: Sequelize.STRING(10), allowNull: false, defaultValue: "ANY" },
      minAge: { type: Sequelize.INTEGER, allowNull: true },
      maxAge: { type: Sequelize.INTEGER, allowNull: true },
      preferredReligion: { type: Sequelize.STRING(30), allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AccommodationPreferences");
  },
};
