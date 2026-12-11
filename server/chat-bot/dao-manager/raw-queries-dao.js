"use strict";

const { cardPlayPool } = require("../../utils/db-connection");

module.exports = class RawQueries {
  static async getUserProfile(id) {
    try {
      let query =
        "SELECT u.user_name, u.email, p.mobile FROM cp_user u JOIN cp_user_profile p ON u.user_id = p.user_id WHERE u.user_id=$1;";
      let [result] = await cardPlayPool.query(query, {
        bind: [id],
      });
      // console.log(result);
      return result;
    } catch (error) {
      throw error;
    }
  }
};
