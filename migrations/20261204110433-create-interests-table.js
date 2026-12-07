
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Interests", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      senderId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      receiverId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      status: {
        type: Sequelize.ENUM("INTERESTED", "PASSED"),
        allowNull: false,
        defaultValue: "INTERESTED",
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addConstraint("Interests", {
      fields: ["senderId", "receiverId"],
      type: "unique",
      name: "unique_sender_receiver_interest",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Interests");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Interests_status";',
    );
  },
};


