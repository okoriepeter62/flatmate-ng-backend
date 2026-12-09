import { Router } from "express";
import protect from "../middlewares/auth-middleware.js";
import authorizeRoles from "../middlewares/role-middleware.js";
import User from "../models/user-model.js";
import AppError from "../utils/app-error.js";
import Report from "../models/report-model.js";
import Block from "../models/block-model.js";
import Notification from "../models/notification-model.js";
import NotificationDevice from "../models/notification-device-model.js";

const router = Router();

const ok = (res, message, data, status = 200) =>
  res.status(status).json({ success: true, message, data });

const admin = [protect, authorizeRoles("ADMIN")];

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

const validateUuid = (value, field = "ID") => {
  if (!isUuid(value)) {
    throw new AppError(`Invalid ${field}.`, 400);
  }
};

const page = (req) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const currentPage = Math.max(Number(req.query.page) || 1, 1);

  return {
    limit,
    offset: (currentPage - 1) * limit,
  };
};

const pagination = (result, limit, offset) => ({
  items: result.rows,
  pagination: {
    page: Math.floor(offset / limit) + 1,
    limit,
    total: result.count,
    totalPages: Math.ceil(result.count / limit),
  },
});

// REPORTS

router.post("/reports/:userId", protect, async (req, res) => {
  validateUuid(req.params.userId, "user ID");

  if (req.user.id === req.params.userId) {
    throw new AppError("You cannot report yourself.", 400);
  }

  const target = await User.findByPk(req.params.userId);

  if (!target) {
    throw new AppError("User not found.", 404);
  }

  const { reason, description } = req.body;

  if (
    typeof reason !== "string" ||
    !reason.trim() ||
    reason.trim().length > 60 ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new AppError("A valid reason and description are required.", 400);
  }

  const item = await Report.create({
    reporterId: req.user.id,
    reportedUserId: target.id,
    reason: reason.trim(),
    description: description.trim(),
  });

  return ok(res, "User reported successfully", item, 201);
});

router.get("/reports/me", protect, async (req, res) => {
  const { limit, offset } = page(req);

  const result = await Report.findAndCountAll({
    where: { reporterId: req.user.id },
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return ok(res, "Your reports retrieved", pagination(result, limit, offset));
});

// BLOCKS

router.post("/blocks/:userId", protect, async (req, res) => {
  validateUuid(req.params.userId, "user ID");

  if (req.user.id === req.params.userId) {
    throw new AppError("You cannot block yourself.", 400);
  }

  const target = await User.findByPk(req.params.userId);

  if (!target) {
    throw new AppError("User not found.", 404);
  }

  const [item, created] = await Block.findOrCreate({
    where: {
      blockerId: req.user.id,
      blockedUserId: target.id,
    },
  });

  return ok(
    res,
    created ? "User blocked successfully" : "User is already blocked",
    item,
    created ? 201 : 200,
  );
});

router.delete("/blocks/:userId", protect, async (req, res) => {
  validateUuid(req.params.userId, "user ID");

  const count = await Block.destroy({
    where: {
      blockerId: req.user.id,
      blockedUserId: req.params.userId,
    },
  });

  if (!count) {
    throw new AppError("Block record not found.", 404);
  }

  return ok(res, "User unblocked successfully", {});
});

router.get("/blocks/me", protect, async (req, res) => {
  const { limit, offset } = page(req);

  const result = await Block.findAndCountAll({
    where: { blockerId: req.user.id },
    include: [
      {
        model: User,
        as: "blockedUser",
        attributes: ["id", "fullName"],
      },
    ],
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return ok(res, "Blocked users retrieved", pagination(result, limit, offset));
});

// NOTIFICATIONS

router.get("/notifications", protect, async (req, res) => {
  const { limit, offset } = page(req);

  const result = await Notification.findAndCountAll({
    where: { userId: req.user.id },
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return ok(res, "Notifications retrieved", pagination(result, limit, offset));
});

router.patch("/notifications/read-all", protect, async (req, res) => {
  await Notification.update(
    { readAt: new Date() },
    {
      where: {
        userId: req.user.id,
        readAt: null,
      },
    },
  );

  return ok(res, "All notifications marked as read", {});
});

router.patch(
  "/notifications/:notificationId/read",
  protect,
  async (req, res) => {
    validateUuid(req.params.notificationId, "notification ID");

    const item = await Notification.findOne({
      where: {
        id: req.params.notificationId,
        userId: req.user.id,
      },
    });

    if (!item) {
      throw new AppError("Notification not found.", 404);
    }

    item.readAt = new Date();
    await item.save();

    return ok(res, "Notification marked as read", item);
  },
);

router.post("/notifications/devices", protect, async (req, res) => {
  const { pushToken, platform, deviceName } = req.body;

  if (
    typeof pushToken !== "string" ||
    !pushToken.trim() ||
    !["IOS", "ANDROID"].includes(platform)
  ) {
    throw new AppError(
      "A pushToken and valid platform (IOS or ANDROID) are required.",
      400,
    );
  }

  const [device, created] = await NotificationDevice.findOrCreate({
    where: { pushToken: pushToken.trim() },
    defaults: {
      userId: req.user.id,
      pushToken: pushToken.trim(),
      platform,
      deviceName,
    },
  });

  if (device.userId !== req.user.id) {
    throw new AppError(
      "This device token is already registered to another account.",
      409,
    );
  }

  return ok(
    res,
    created ? "Device registered" : "Device already registered",
    device,
    created ? 201 : 200,
  );
});

router.delete(
  "/notifications/devices/:deviceId",
  protect,
  async (req, res) => {
    validateUuid(req.params.deviceId, "device ID");

    const count = await NotificationDevice.destroy({
      where: {
        id: req.params.deviceId,
        userId: req.user.id,
      },
    });

    if (!count) {
      throw new AppError("Device not found.", 404);
    }

    return ok(res, "Device removed", {});
  },
);

// ADMIN

router.get("/admin/dashboard", ...admin, async (req, res) => {
  const [users, reports, pendingReports, suspendedUsers] = await Promise.all([
    User.count(),
    Report.count(),
    Report.count({ where: { status: "PENDING" } }),
    User.count({ where: { status: "SUSPENDED" } }),
  ]);

  return ok(res, "Admin dashboard retrieved", {
    users,
    reports,
    pendingReports,
    suspendedUsers,
  });
});

router.get("/admin/users", ...admin, async (req, res) => {
  const { limit, offset } = page(req);

  const result = await User.findAndCountAll({
    attributes: { exclude: ["password"] },
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return ok(res, "Users retrieved", pagination(result, limit, offset));
});

router.get("/admin/users/:userId", ...admin, async (req, res) => {
  validateUuid(req.params.userId, "user ID");

  const user = await User.findByPk(req.params.userId, {
    attributes: { exclude: ["password"] },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  return ok(res, "User retrieved", user);
});

router.patch("/admin/users/:userId/status", ...admin, async (req, res) => {
  validateUuid(req.params.userId, "user ID");

  const { status } = req.body;

  if (!["ACTIVE", "SUSPENDED"].includes(status)) {
    throw new AppError("Status must be ACTIVE or SUSPENDED.", 400);
  }

  if (req.params.userId === req.user.id && status !== "ACTIVE") {
    throw new AppError("You cannot suspend your own account.", 400);
  }

  const user = await User.findByPk(req.params.userId);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  user.status = status;
  await user.save();

  return ok(res, "User status updated", {
    id: user.id,
    status: user.status,
  });
});

router.get("/admin/reports", ...admin, async (req, res) => {
  const { limit, offset } = page(req);

  const result = await Report.findAndCountAll({
    include: [
      {
        model: User,
        as: "reporter",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: User,
        as: "reportedUser",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: User,
        as: "reviewer",
        attributes: ["id", "fullName", "email"],
      },
    ],
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return ok(res, "Reports retrieved", pagination(result, limit, offset));
});

router.get("/admin/reports/:reportId", ...admin, async (req, res) => {
  validateUuid(req.params.reportId, "report ID");

  const item = await Report.findByPk(req.params.reportId, {
    include: [
      {
        model: User,
        as: "reporter",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: User,
        as: "reportedUser",
        attributes: ["id", "fullName", "email"],
      },
      {
        model: User,
        as: "reviewer",
        attributes: ["id", "fullName", "email"],
      },
    ],
  });

  if (!item) {
    throw new AppError("Report not found.", 404);
  }

  return ok(res, "Report retrieved", item);
});

router.patch("/admin/reports/:reportId", ...admin, async (req, res) => {
  validateUuid(req.params.reportId, "report ID");

  const { status, adminComment } = req.body;

  if (!["UNDER_REVIEW", "RESOLVED", "DISMISSED"].includes(status)) {
    throw new AppError("Invalid report status.", 400);
  }

  if (
    adminComment !== undefined &&
    adminComment !== null &&
    typeof adminComment !== "string"
  ) {
    throw new AppError("Admin comment must be text.", 400);
  }

  const item = await Report.findByPk(req.params.reportId);

  if (!item) {
    throw new AppError("Report not found.", 404);
  }

  item.status = status;
  item.adminComment = adminComment?.trim() || null;
  item.reviewedBy = req.user.id;

  await item.save();

  return ok(res, "Report updated", item);
});

router.get("/admin/analytics", ...admin, async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalReports,
    pendingReports,
    resolvedReports,
  ] = await Promise.all([
    User.count(),
    User.count({ where: { status: "ACTIVE" } }),
    User.count({ where: { status: "SUSPENDED" } }),
    Report.count(),
    Report.count({ where: { status: "PENDING" } }),
    Report.count({ where: { status: "RESOLVED" } }),
  ]);

  return ok(res, "Analytics retrieved", {
    users: {
      total: totalUsers,
      active: activeUsers,
      suspended: suspendedUsers,
    },
    reports: {
      total: totalReports,
      pending: pendingReports,
      resolved: resolvedReports,
    },
  });
});

// Verification review will be added after Person 2 confirms the model.

export default router;