"use strict";
const userRating = require("../models/cp_user_nps_rating");
const Dao = require("./dao");

class UserRatigDao extends Dao {
  constructor() {
    super(userRating);
  }
}
module.exports = new UserRatigDao();
