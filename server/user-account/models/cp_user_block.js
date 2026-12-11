"use strict";
const sequelize = require("../../utils/db-connection").cardPlayPool;
const Sequelize = require("sequelize");

const cp_user_block = sequelize.define(
  "cp_user_block",
  {
    id: { type: Sequelize.INTEGER, field: "id", autoIncrement: true, primaryKey: true },
    userId: { type: Sequelize.INTEGER, field: "user_id" },
    blockType: { type: Sequelize.TINYINT, field: "block_type" },
    status: { type: Sequelize.TINYINT, field: "status" },
    startTime: { type: Sequelize.INTEGER, field: "start_time" },
    endTime: { type: Sequelize.INTEGER, field: "end_time" },
    blockTime: { type: Sequelize.INTEGER, field: "block_time" },
    unblockTime: { type: Sequelize.INTEGER, field: "unblock_time" },
    disputeTime: { type: Sequelize.INTEGER, field: "dispute_time" },
    blockAdminName: { type: Sequelize.STRING, field: "block_admin_name" },
    unblockAdminName: { type: Sequelize.STRING, field: "unblock_admin_name" },
    reason: { type: Sequelize.STRING, field: "reason" },
    unblockRemarks: { type: Sequelize.TEXT, field: "unblock_remarks" },
    remarks: { type: Sequelize.TEXT, field: "remarks" },
    disputeRemark: { type: Sequelize.TEXT, field: "dispute_remark" },
    userAction: { type: Sequelize.TINYINT, field: "user_action" },
    disputeRaised: { type: Sequelize.TINYINT, field: "dispute_raised" },
    approvedBy: { type: Sequelize.STRING, field: "approved_by" },
    linuxModifiedOn: { type: Sequelize.INTEGER, field: "linux_modified_on" },
    linuxAddedOn: { type: Sequelize.INTEGER, field: "linux_added_on" },
  },
  {
    timestamps: false,
    freezeTableName: true,
  }
);
module.exports = cp_user_block;
