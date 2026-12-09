"use strict";

/**
 * Migration: Accommodations and AccommodationImages
 * Developer: Person 2
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Accommodations", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      title: { type: Sequelize.STRING(120), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      city: { type: Sequelize.STRING(60), allowNull: false },
      location: { type: Sequelize.STRING(100), allowNull: false },
      accommodationType: { type: Sequelize.STRING(30), allowNull: false },
      totalRent: { type: Sequelize.INTEGER, allowNull: false },
      rentContribution: { type: Sequelize.INTEGER, allowNull: false },
      availableRooms: { type: Sequelize.INTEGER, allowNull: false },
      availableFrom: { type: Sequelize.DATEONLY, allowNull: false },
      genderPreference: { type: Sequelize.STRING(10), allowNull: false, defaultValue: "ANY" },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "ACTIVE" },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex("Accommodations", ["userId"]);
    await queryInterface.addIndex("Accommodations", ["city", "location"]);

    await queryInterface.createTable("AccommodationImages", {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
      accommodationId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Accommodations", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      url: { type: Sequelize.STRING(500), allowNull: false },
      publicId: { type: Sequelize.STRING(255), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex("AccommodationImages", ["accommodationId"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AccommodationImages");
    await queryInterface.dropTable("Accommodations");
  },
};
