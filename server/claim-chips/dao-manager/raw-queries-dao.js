'use strict';

const cardPlayPokerPool = require("../../utils/db-connection").cardplayPokerPool;
const cardPlayPool = require("../../utils/db-connection").cardPlayPool;


module.exports = class RawQueries {

    // static async getAccountDetails(userId) {
    //     try {
    //         let query = `SELECT 
    //                     @ib := promo_chips ib,
    //                     @redeemable := (real_chips + deposite) redeemable,
    //                     (SELECT CONCAT(first_name , " " , last_name ) FROM cp_user_profile where user_id = a.user_id limit 1) fullName,
    //                     IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "freeroll"  and user_id = a.user_id limit 1), 0) freeroll,
    //                     IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "payoff_bonus" and user_id = a.user_id limit 1), 0) booster,
    //                     @vip := IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "vip"  and user_id = a.user_id limit 1), 0 ) vip ,
    //                     (@redeemable + @ib+ @vip) total
    //                     FROM cp_user_account a , (SELECT @redeemable :=0, @vip := 0, @ib := 0) b
    //                     WHERE a.user_id = $1 limit 1`;
    //         const result = await cardPlayPool.query(query, {bind: [userId]});
    //         return result[0];
    //     } catch (error) {
    //         throw new Error(error);
    //     }
    // }
}