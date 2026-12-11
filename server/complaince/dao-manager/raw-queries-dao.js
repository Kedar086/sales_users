"use strict";

const { cardPlayPool } = require("../../utils/db-connection");

module.exports = class RawQueries {
  static async getComplaince() {
    try {
      let query = "SELECT name FROM cardplay.cp_compliance_tags;";
      let [result] = await cardPlayPool.query(query, { bind: [], });
      return result;
    } catch (error) {
      throw error;
    }
  }


  static async updateComplainceName(name, userId) {
    try {

      let query = `UPDATE cardplay.cp_user_profile SET compliance_tag = $name WHERE user_id=$userId`;

      let [result, fields] = await cardPlayPool.query(query, { bind: { name, userId } });

      return result;
    } catch (error) {
      throw error;
    }
  }
};
