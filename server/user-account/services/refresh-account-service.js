'use strict';
const {
    userDao,
    userProfileDao,
    rawQueriesDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const responseMessage = require('../../utils/response-message');
const { promiseOrCallback } = require('mongoose/lib/utils');
const logger = require("../../utils/logger").logger;

const refreshAccount = async (requestObj)=>{
    let responseObject=Util.responseFormat();
    try {
        let userId = requestObj.userId;
        let [userData, userProfileData] = await Promise.all(
            [ userDao.findOne({userId}),
            userProfileDao.findOne({userId})
        ]);
        if(!userData || !userProfileData){
            responseObject = Util.response(responseCode.USER_NOT_FOUND,{},responseMessage[responseCode.USER_NOT_FOUND]);
            return responseObject;
        }
        
        let email = userData.email;
        let mobile = userProfileData.mobile;

        if(mobile){
            await Promise.all(
                [rawQueriesDao.refreshMobile(mobile),
                rawQueriesDao.deleteUsedMobile(mobile),
                rawQueriesDao.deleteMobileVerificationPages(mobile),
                rawQueriesDao.deleteMobileVerification(mobile),
                rawQueriesDao.deleteAlternateMobileVerification(mobile),
            ]);
        }

        if(email){
            await rawQueriesDao.refreshEmail(userId);
        }
        responseObject=Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.ACCOUNT_REFRESH]);
    } catch (error) {
        logger.error({
            err: error,
            methodName: "refreshMobile",
            fileName: path.basename(__filename),
          });
    }
    return responseObject;
}

module.exports = refreshAccount;