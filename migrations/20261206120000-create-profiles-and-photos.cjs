"use strict";

/**
 * Migration: Profiles and ProfilePhotos
 * Developer: Person 2
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Profiles", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      fullName: { type: Sequelize.STRING(100), allowNull: false },
      dateOfBirth: { type: Sequelize.DATEONLY, allowNull: false },
      gender: { type: Sequelize.STRING(10), allowNull: false },
      religion: { type: Sequelize.STRING(30), allowNull: true },
      bio: { type: Sequelize.STRING(300), allowNull: true },
      city: { type: Sequelize.STRING(60), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.createTable("ProfilePhotos", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      profileId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Profiles", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      url: { type: Sequelize.STRING(500), allowNull: false },
      publicId: { type: Sequelize.STRING(255), allowNull: false },
      position: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex("ProfilePhotos", ["profileId"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("ProfilePhotos");
    await queryInterface.dropTable("Profiles");
  },
};
