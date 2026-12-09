import "dotenv/config";

import { randomUUID } from "node:crypto";
import { Op } from "sequelize";

import sequelize from "../src/config/database.js";
import { env } from "../src/config/env.js";

import User from "../src/models/user-model.js";
import Report from "../src/models/report-model.js";
import Block from "../src/models/block-model.js";
import Notification from "../src/models/notification-model.js";
import NotificationDevice from "../src/models/notification-device-model.js";

import "../src/models/person4-associations.js";

const API_URL = process.env.API_URL || "http://localhost:3000/api";

const testId = randomUUID().slice(0, 8);

const createdUserIds = [];
const createdEmails = [];

let passed = 0;
let failed = 0;

const check = (description, condition) => {
  if (condition) {
    passed++;
    console.log(`PASS: ${description}`);
  } else {
    failed++;
    console.error(`FAIL: ${description}`);
  }
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token
        ? { Authorization: `Bearer ${options.token}` }
        : {}),
      ...options.headers,
    },
  });

  let body = {};

  try {
    body = await response.json();
  } catch {
    // Response may not contain JSON.
  }

  return {
    status: response.status,
    body,
  };
};

// Refuse to run against a remote database or API.
const assertLocalEnvironment = () => {
  if (env.isProduction) {
    throw new Error("Refusing to run tests in production.");
  }

  let databaseHost = env.database.host;

  if (env.database.url) {
    databaseHost = new URL(env.database.url).hostname;
  }

  const localHosts = ["localhost", "127.0.0.1", "::1"];

  if (!localHosts.includes(databaseHost)) {
    throw new Error(
      `Refusing to test a non-local database. Detected host: ${databaseHost}`,
    );
  }

  const apiHost = new URL(API_URL).hostname;

  if (!localHosts.includes(apiHost)) {
    throw new Error(
      `Refusing to test a non-local API. Detected host: ${apiHost}`,
    );
  }

  console.log("Local environment safety check passed.");
};

// Register and authenticate a temporary user.
const createTestUser = async (role = "ROOM_SEEKER") => {
  const email = `person4-${testId}-${createdEmails.length + 1}@example.com`;
  const phone = `080${Date.now().toString().slice(-7)}${createdEmails.length}`;

  const password = "TestPassword123!";

  createdEmails.push(email);

  const registration = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      fullName: `Person Four Test ${createdEmails.length}`,
      email,
      phone,
      password,
      acceptTerms: true,
      acceptPrivacyPolicy: true,
    }),
  });

  if (registration.status !== 201 && registration.status !== 200) {
    throw new Error(
      `Test registration failed: ${JSON.stringify(registration.body)}`,
    );
  }

  const registeredUser = await User.findOne({
  where: { email },
  attributes: ["id"],
});

if (!registeredUser) {
  throw new Error("Registered test user could not be found.");
}

createdUserIds.push(registeredUser.id);

  const login = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const token = login.body?.data?.accessToken;

  if (!token) {
    throw new Error(
      `Test login failed: ${JSON.stringify(login.body)}`,
    );
  }

  const selection = await request("/auth/select-user-type", {
    method: "PATCH",
    token,
    body: JSON.stringify({ userType: role }),
  });

  if (selection.status !== 200) {
    throw new Error(
      `User type selection failed: ${JSON.stringify(selection.body)}`,
    );
  }

  const me = await request("/auth/me", { token });

  const userId = me.body?.data?.user?.id;

  if (!userId) {
    throw new Error(
      `Could not retrieve test user ID: ${JSON.stringify(me.body)}`,
    );
  }


  return {
    id: userId,
    email,
    password,
    token,
  };
};

const runTests = async () => {
  assertLocalEnvironment();

  await sequelize.authenticate();

  console.log("\nDatabase connection successful.\n");

  // Create temporary accounts.
  const reporter = await createTestUser("ROOM_SEEKER");
  const target = await createTestUser("ROOM_HAVER");
  const admin = await createTestUser("ROOM_SEEKER");

  // Promote only the temporary test account to ADMIN.
  await User.update(
    {
      role: "ADMIN",
      hasSelectedUserType: true,
    },
    {
      where: { id: admin.id },
    },
  );

  // Log in again after promotion.
  const adminLogin = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: admin.email,
      password: admin.password,
    }),
  });

  admin.token = adminLogin.body?.data?.accessToken;

  check("Temporary admin account created", Boolean(admin.token));

  console.log("\n--- REPORT TESTS ---");

  const report = await request(`/reports/${target.id}`, {
    method: "POST",
    token: reporter.token,
    body: JSON.stringify({
      reason: "FRAUD",
      description: "This is a temporary Person 4 smoke-test report.",
    }),
  });

  check("User can submit a report", report.status === 201);

  const myReports = await request("/reports/me", {
    token: reporter.token,
  });

  check("User can view their submitted reports", myReports.status === 200);

  const selfReport = await request(`/reports/${reporter.id}`, {
    method: "POST",
    token: reporter.token,
    body: JSON.stringify({
      reason: "OTHER",
      description: "Testing self-report validation.",
    }),
  });

  check("User cannot report themselves", selfReport.status === 400);

  console.log("\n--- BLOCK TESTS ---");

  const block = await request(`/blocks/${target.id}`, {
    method: "POST",
    token: reporter.token,
  });

  check("User can block another user", block.status === 201);

  const duplicateBlock = await request(`/blocks/${target.id}`, {
    method: "POST",
    token: reporter.token,
  });

  check("Duplicate block does not create another record", duplicateBlock.status === 200);

  const myBlocks = await request("/blocks/me", {
    token: reporter.token,
  });

  check("User can view their blocked users", myBlocks.status === 200);

  const unblock = await request(`/blocks/${target.id}`, {
    method: "DELETE",
    token: reporter.token,
  });

  check("User can unblock another user", unblock.status === 200);

  console.log("\n--- NOTIFICATION TESTS ---");

  // Seed a notification because there is no public create-notification route.
  const notification = await Notification.create({
    userId: reporter.id,
    title: "Smoke Test Notification",
    message: "Temporary notification created by the Person 4 test.",
    type: "GENERAL",
    data: {},
  });

  const notifications = await request("/notifications", {
    token: reporter.token,
  });

  check("User can view notifications", notifications.status === 200);

  const readNotification = await request(
    `/notifications/${notification.id}/read`,
    {
      method: "PATCH",
      token: reporter.token,
    },
  );

  check("User can mark a notification as read", readNotification.status === 200);

  const readAll = await request("/notifications/read-all", {
    method: "PATCH",
    token: reporter.token,
  });

  check("User can mark all notifications as read", readAll.status === 200);

  console.log("\n--- DEVICE TESTS ---");

  const pushToken = `person4-test-${randomUUID()}`;

  const device = await request("/notifications/devices", {
    method: "POST",
    token: reporter.token,
    body: JSON.stringify({
      pushToken,
      platform: "ANDROID",
      deviceName: "Person 4 Test Device",
    }),
  });

  check("User can register a notification device", device.status === 201);

  const duplicateDevice = await request("/notifications/devices", {
    method: "POST",
    token: reporter.token,
    body: JSON.stringify({
      pushToken,
      platform: "ANDROID",
      deviceName: "Person 4 Test Device",
    }),
  });

  check("User can register an existing device token again", duplicateDevice.status === 200);

  const deviceId = device.body?.data?.id;

  if (deviceId) {
    const removeDevice = await request(
      `/notifications/devices/${deviceId}`,
      {
        method: "DELETE",
        token: reporter.token,
      },
    );

    check("User can remove their registered device", removeDevice.status === 200);
  } else {
    check("Device response contains an ID", false);
  }

  console.log("\n--- ADMIN TESTS ---");

  const dashboard = await request("/admin/dashboard", {
    token: admin.token,
  });

  check("Admin can access dashboard", dashboard.status === 200);

  const users = await request("/admin/users", {
    token: admin.token,
  });

  check("Admin can view users", users.status === 200);

  const userDetails = await request(`/admin/users/${target.id}`, {
    token: admin.token,
  });

  check("Admin can view a user's details", userDetails.status === 200);

  const reports = await request("/admin/reports", {
    token: admin.token,
  });

  check("Admin can view reports", reports.status === 200);

  const reportId = report.body?.data?.id;

  if (reportId) {
    const reportDetails = await request(`/admin/reports/${reportId}`, {
      token: admin.token,
    });

    check("Admin can view report details", reportDetails.status === 200);

    const review = await request(`/admin/reports/${reportId}`, {
      method: "PATCH",
      token: admin.token,
      body: JSON.stringify({
        status: "UNDER_REVIEW",
        adminComment: "Reviewed during automated smoke testing.",
      }),
    });

    check("Admin can review a report", review.status === 200);
  } else {
    check("Report response contains an ID", false);
  }

  const analytics = await request("/admin/analytics", {
    token: admin.token,
  });

  check("Admin can access analytics", analytics.status === 200);

  const regularAdminAccess = await request("/admin/dashboard", {
    token: reporter.token,
  });

  check(
    "Regular user cannot access admin dashboard",
    regularAdminAccess.status === 403,
  );

  console.log("\n--- ACCOUNT STATUS TESTS ---");

  const suspend = await request(`/admin/users/${target.id}/status`, {
    method: "PATCH",
    token: admin.token,
    body: JSON.stringify({ status: "SUSPENDED" }),
  });

  check("Admin can suspend a user", suspend.status === 200);

  const suspendedAccess = await request("/auth/me", {
    token: target.token,
  });

  check("Suspended user cannot access protected routes", suspendedAccess.status === 403);

  const restore = await request(`/admin/users/${target.id}/status`, {
    method: "PATCH",
    token: admin.token,
    body: JSON.stringify({ status: "ACTIVE" }),
  });

  check("Admin can reactivate a suspended user", restore.status === 200);
};

const cleanup = async () => {
  console.log("\n--- CLEANUP ---");

  if (createdUserIds.length > 0) {
    // Related records are configured to cascade when their users are deleted.
    await User.destroy({
      where: {
        id: {
          [Op.in]: createdUserIds,
        },
      },
    });

    console.log(`Removed ${createdUserIds.length} temporary test users.`);
  }
};

try {
  await runTests();
} catch (error) {
  failed++;
  console.error("\nTEST EXECUTION ERROR:");
  console.error(error.message);
} finally {
  try {
    await cleanup();
  } catch (cleanupError) {
    console.error("Cleanup error:", cleanupError.message);
    failed++;
  }

  await sequelize.close();

  console.log("\n==============================");
  console.log("PERSON 4 SMOKE TEST SUMMARY");
  console.log("==============================");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log("==============================");

  if (failed > 0) {
    process.exitCode = 1;
  }
}
