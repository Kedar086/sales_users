"use strict";
const sequelize = require("../../utils/db-connection").cardPlayPool;
const Sequelize = require("sequelize");

const cp_user_nps_skip = sequelize.define(
  "cp_user_nps_skip",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: "id",
    },
    userId: { type: Sequelize.INTEGER, field: "user_id" },
    skipCount: { type: Sequelize.INTEGER, field: "skip_count" },
    linuxAddedOn: { type: Sequelize.INTEGER, field: "linux_added_on" },
    linuxModifiedOn: { type: Sequelize.INTEGER, field: "linux_modified_on" },
  
  },
  {
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = cp_user_nps_skip;
