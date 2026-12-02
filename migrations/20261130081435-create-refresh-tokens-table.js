/**
 * Refresh Tokens Table Migration
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Stores hashed refresh tokens for secure
 * authentication, token rotation and session management.
 */

"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("RefreshTokens", {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.literal("gen_random_uuid()"),
                primaryKey: true,
                allowNull: false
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

            revokedAt: {
                type: Sequelize.DATE,
                allowNull: true
            },

            replacedByTokenId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: "RefreshTokens",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL"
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

        await queryInterface.addIndex("RefreshTokens", ["userId"]);
        await queryInterface.addIndex("RefreshTokens", ["expiresAt"]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("RefreshTokens");
    }
};