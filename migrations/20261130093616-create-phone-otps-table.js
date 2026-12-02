"use strict";

/**
 * Phone OTP Migration
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Creates the table for secure phone
 * number verification using one-time passwords.
 */

const { Sequelize } = require("sequelize");

module.exports = {
    async up(queryInterface) {
        await queryInterface.createTable("PhoneOtps", {
            id: {
                type: Sequelize.UUID,
                allowNull: false,
                primaryKey: true,
                defaultValue: Sequelize.literal("gen_random_uuid()")
            },

            userId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: "Users",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE"
            },

            phone: {
                type: Sequelize.STRING(20),
                allowNull: false
            },

            otpHash: {
                type: Sequelize.STRING(255),
                allowNull: false
            },

            expiresAt: {
                type: Sequelize.DATE,
                allowNull: false
            },

            attempts: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0
            },

            usedAt: {
                type: Sequelize.DATE,
                allowNull: true
            },

            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        await queryInterface.addIndex("PhoneOtps", ["userId"]);
        await queryInterface.addIndex("PhoneOtps", ["phone"]);
        await queryInterface.addIndex("PhoneOtps", ["expiresAt"]);
    },

    async down(queryInterface) {
        await queryInterface.dropTable("PhoneOtps");
    }
};