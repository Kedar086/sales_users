"use strict";
const userNpsSkip = require("../models/cp_user_nps_skip");
const Dao = require("./dao");

class UserRatingSkipDao extends Dao {
  constructor() {
    super(userNpsSkip);
  }
}
module.exports = new UserRatingSkipDao();
