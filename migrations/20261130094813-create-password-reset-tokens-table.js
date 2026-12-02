"use strict";

/**
 * Password Reset Tokens Migration
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Creates a table for securely managing
 * password reset tokens.
 */

const { Sequelize } = require("sequelize");

module.exports = {
    async up(queryInterface) {
        await queryInterface.createTable("PasswordResetTokens", {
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

            tokenHash: {
                type: Sequelize.STRING(255),
                allowNull: false,
                unique: true
            },

            expiresAt: {
                type: Sequelize.DATE,
                allowNull: false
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

        await queryInterface.addIndex("PasswordResetTokens", ["userId"]);

        await queryInterface.addIndex("PasswordResetTokens", ["expiresAt"]);
    },

    async down(queryInterface) {
        await queryInterface.dropTable("PasswordResetTokens");
    }
};