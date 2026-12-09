"use strict";

/**
 * Migration: LifestylePreferences
 * Developer: Person 2
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("LifestylePreferences", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      cleanliness: { type: Sequelize.STRING(30), allowNull: false },
      noiseTolerance: { type: Sequelize.STRING(30), allowNull: false },
      visitors: { type: Sequelize.STRING(30), allowNull: false },
      smoking: { type: Sequelize.STRING(30), allowNull: false },
      pets: { type: Sequelize.STRING(30), allowNull: false },
      paysBillsOnTime: { type: Sequelize.BOOLEAN, allowNull: false },
      privacyPreference: { type: Sequelize.STRING(30), allowNull: false },
      cookingHabits: { type: Sequelize.STRING(30), allowNull: false },
      kitchenHabits: { type: Sequelize.STRING(30), allowNull: false },
      workSchedule: { type: Sequelize.STRING(30), allowNull: false },
      sleepTime: { type: Sequelize.STRING(30), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("LifestylePreferences");
  },
};
