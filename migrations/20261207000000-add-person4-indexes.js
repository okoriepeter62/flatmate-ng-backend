"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex("Reports", ["reporterId"], {
      name: "reports_reporter_id_index",
    });

    await queryInterface.addIndex("Reports", ["reportedUserId"], {
      name: "reports_reported_user_id_index",
    });

    await queryInterface.addIndex("Reports", ["reviewedBy"], {
      name: "reports_reviewed_by_index",
    });

    await queryInterface.addIndex("Reports", ["status"], {
      name: "reports_status_index",
    });

    await queryInterface.addIndex("Notifications", ["userId", "createdAt"], {
      name: "notifications_user_created_at_index",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex(
      "Notifications",
      "notifications_user_created_at_index",
    );

    await queryInterface.removeIndex("Reports", "reports_status_index");
    await queryInterface.removeIndex("Reports", "reports_reviewed_by_index");
    await queryInterface.removeIndex(
      "Reports",
      "reports_reported_user_id_index",
    );
    await queryInterface.removeIndex("Reports", "reports_reporter_id_index");
  },
};