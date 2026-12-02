/**
 * Update Users Table for User Type Selection
 *
 * Project: Flatmate NG
 * Developer: Person 1
 * Purpose: Allows newly registered users to select
 * Room Seeker or Room Haver after their first login.
 */

"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        // Allow users to register before selecting their account type.
        await queryInterface.changeColumn("Users", "role", {
            type: Sequelize.ENUM(
                "ROOM_SEEKER",
                "ROOM_HAVER",
                "ADMIN"
            ),
            allowNull: true
        });

        // Track whether the user has selected an account type.
        await queryInterface.addColumn("Users", "hasSelectedUserType", {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false
        });
    },

    async down(queryInterface, Sequelize) {
        // Remove the account-type selection field.
        await queryInterface.removeColumn(
            "Users",
            "hasSelectedUserType"
        );

        // Restore the original requirement for a role.
        await queryInterface.changeColumn("Users", "role", {
            type: Sequelize.ENUM(
                "ROOM_SEEKER",
                "ROOM_HAVER",
                "ADMIN"
            ),
            allowNull: false
        });
    }
};