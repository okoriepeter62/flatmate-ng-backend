"use strict";

/**
 * Migration: Verifications (identity and workplace documents)
 * Developer: Person 2
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Verifications", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      verificationType: { type: Sequelize.STRING(20), allowNull: false },
      documentType: { type: Sequelize.STRING(40), allowNull: false },
      storageKey: { type: Sequelize.STRING(500), allowNull: false },
      originalName: { type: Sequelize.STRING(255), allowNull: false },
      mimeType: { type: Sequelize.STRING(100), allowNull: false },
      sizeBytes: { type: Sequelize.INTEGER, allowNull: false },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "PENDING" },
      adminComment: { type: Sequelize.TEXT, allowNull: true },
      reviewedBy: { type: Sequelize.UUID, allowNull: true },
      reviewedAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex("Verifications", ["userId", "verificationType"]);
    await queryInterface.addIndex("Verifications", ["status"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Verifications");
  },
};
