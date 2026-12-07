
import User from "./user-model.js";
import Report from "./report-model.js";
import Block from "./block-model.js";
import Notification from "./notification-model.js";
import NotificationDevice from "./notification-device-model.js";

// Report associations
User.hasMany(Report, {
  foreignKey: "reporterId",
  as: "submittedReports",
});

User.hasMany(Report, {
  foreignKey: "reportedUserId",
  as: "receivedReports",
});

User.hasMany(Report, {
  foreignKey: "reviewedBy",
  as: "reviewedReports",
});

Report.belongsTo(User, {
  foreignKey: "reporterId",
  as: "reporter",
});

Report.belongsTo(User, {
  foreignKey: "reportedUserId",
  as: "reportedUser",
});

Report.belongsTo(User, {
  foreignKey: "reviewedBy",
  as: "reviewer",
});

// Block associations
User.hasMany(Block, {
  foreignKey: "blockerId",
  as: "blocksMade",
});

User.hasMany(Block, {
  foreignKey: "blockedUserId",
  as: "blocksReceived",
});

Block.belongsTo(User, {
  foreignKey: "blockerId",
  as: "blocker",
});

Block.belongsTo(User, {
  foreignKey: "blockedUserId",
  as: "blockedUser",
});

// Notification associations
User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Notification device associations
User.hasMany(NotificationDevice, {
  foreignKey: "userId",
  as: "notificationDevices",
});

NotificationDevice.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

export {
  Report,
  Block,
  Notification,
  NotificationDevice,
};
