'use strict';

const cardPlayPool = require("../../utils/db-connection").cardPlayPool;


module.exports = class RawQueries {

    static async getUserNameByUserId(userId) {
        try {
            let query = `SELECT user_name FROM cp_user WHERE user_id= $1`;
            const result = await cardPlayPool.query(query, {bind: [userId]});
            return result[0][0].user_name;
        } catch (error) {
            throw error;
        }
    }
}