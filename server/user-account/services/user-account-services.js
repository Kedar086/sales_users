'use strict';
const {
    rawQueriesDao,
    loyaltyDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const getUserAccount = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {

        let userId = requestObject.userId;

        let params = {
            userId: (userId),
        };
        let [userDetails, loyaltyDetails] = await Promise.all([
            rawQueriesDao.getAccountDetails(userId),
            loyaltyDao.findOne(params)
        ]);

        // let userData = Object.assign({
        //     "booster": 0,
        //     "crowns": 0,
        //     "freeroll": 0,
        //     "fullName": "",
        //     "userName": "",
        //     "ib": 0,
        //     "tbChips": 0,
        //     "level": 0,
        //     "redeemable": 0,
        //     "total": 0,
        //     "vip": 0,
        // }, userDetails[0], loyaltyDetails);

        responseObject.code = responseCode.SUCCESS;
        responseObject.data = {
            userId: userId,
            fullName: "",
            userName: "",
            booster: 0,
            deposite: 0,
            bonus: 0,
            lockedBonus: 0,
            redeemable: 0,
            winningPercentage: 0,
            ...(userDetails[0] || {}),
            ...(loyaltyDetails || {})
        };
        
        // responseObject.data = {
        //     "booster": userData.booster,
        //     "crowns": userData.crowns,
        //     "freeroll": userData.freeroll,
        //     "fullName": userData.fullName,
        //     "userName": userData.userName,
        //     "ib": userData.ib,
        //     "level": userData.level,
        //     "redeemable": userData.redeemable || 0,
        //     "total": userData.total || 0,
        //     "vip": userData.vip || 0,
        //     "tbChips": userData.tbChips || 0,
        //     "userId": userId
        // };
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = getUserAccount;