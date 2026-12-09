"use strict";
module.exports = {
  async up(q, S) {
    await q.createTable("Reports", {
      id: {
        type: S.UUID,
        defaultValue: S.literal("gen_random_uuid()"),
        primaryKey: true,
        allowNull: false,
      },
      reporterId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      reportedUserId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      reason: { type: S.STRING(60), allowNull: false },
      description: { type: S.TEXT, allowNull: false },
      status: {
        type: S.ENUM("PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"),
        allowNull: false,
        defaultValue: "PENDING",
      },
      adminComment: { type: S.TEXT, allowNull: true },
      reviewedBy: {
        type: S.UUID,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onDelete: "SET NULL",
      },
      createdAt: { type: S.DATE, allowNull: false },
      updatedAt: { type: S.DATE, allowNull: false },
    });
    await q.createTable("Blocks", {
      id: {
        type: S.UUID,
        defaultValue: S.literal("gen_random_uuid()"),
        primaryKey: true,
        allowNull: false,
      },
      blockerId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      blockedUserId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      createdAt: { type: S.DATE, allowNull: false },
    });
    await q.addConstraint("Blocks", {
      fields: ["blockerId", "blockedUserId"],
      type: "unique",
      name: "blocks_unique_pair",
    });
    await q.createTable("Notifications", {
      id: {
        type: S.UUID,
        defaultValue: S.literal("gen_random_uuid()"),
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      title: { type: S.STRING(160), allowNull: false },
      message: { type: S.TEXT, allowNull: false },
      type: { type: S.STRING(60), allowNull: false, defaultValue: "GENERAL" },
      data: { type: S.JSONB, allowNull: false, defaultValue: {} },
      readAt: { type: S.DATE, allowNull: true },
      createdAt: { type: S.DATE, allowNull: false },
      updatedAt: { type: S.DATE, allowNull: false },
    });
    await q.createTable("NotificationDevices", {
      id: {
        type: S.UUID,
        defaultValue: S.literal("gen_random_uuid()"),
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: S.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onDelete: "CASCADE",
      },
      pushToken: { type: S.STRING(500), allowNull: false, unique: true },
      platform: { type: S.ENUM("IOS", "ANDROID"), allowNull: false },
      deviceName: { type: S.STRING(120), allowNull: true },
      createdAt: { type: S.DATE, allowNull: false },
      updatedAt: { type: S.DATE, allowNull: false },
    });
  },
  async down(q) {
    await q.dropTable("NotificationDevices");
    await q.dropTable("Notifications");
    await q.dropTable("Blocks");
    await q.dropTable("Reports");
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_NotificationDevices_platform";');
    await q.sequelize.query('DROP TYPE IF EXISTS "enum_Reports_status";');
  },
};
