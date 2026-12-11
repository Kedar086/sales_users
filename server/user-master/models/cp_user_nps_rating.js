"use strict";
const sequelize = require("../../utils/db-connection").cardPlayPool;
const Sequelize = require("sequelize");

const cp_user_nps_rating = sequelize.define(
  "cp_user_nps_rating",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: "id",
    },
    userId: { type: Sequelize.INTEGER, field: "user_id" },
    rating: { type: Sequelize.INTEGER, field: "rating" },
    source: {type: Sequelize.STRING, field: 'source'},
    linuxAddedOn: {
      field: "linux_added_on",
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    linuxModifiedOn: {
      field: "linux_modified_on",
      type: Sequelize.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = cp_user_nps_rating;
