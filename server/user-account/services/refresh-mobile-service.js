'use strict';
const {
    rawQueriesDao,
    userProfileDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const responseMessage = require('../../utils/response-message');
const logger = require("../../utils/logger").logger;
const gethashValueFromRedis = require('../../utils/get-sys-props-from-redis');
const { SYSTEM_PROPERTY_KEY, SYSTEM_PROPERTIES } = require('../../utils/constants');

module.exports= class refreshMobileServices{
    static async refreshMobile(requestObj){
        let responseObject=Util.responseFormat();
        try {
            let mobile=requestObj.mobile;
            let query = {
                mobile,
            };
            let mobileExist= await userProfileDao.findOne(query);
            if(!mobileExist){
                responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.MOBILE_REFRESH]);
                return responseObject;
            }
            await Promise.all(
                [rawQueriesDao.refreshMobile(mobile),
                rawQueriesDao.deleteUsedMobile(mobile),
                rawQueriesDao.deleteMobileVerificationPages(mobile),
                rawQueriesDao.deleteMobileVerification(mobile),
                rawQueriesDao.deleteAlternateMobileVerification(mobile)
            ]);
            responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.MOBILE_REFRESH]);
        } catch (error) {
            throw error;
        }
        return responseObject;
    }

    static async refreshMobileList(requestObj){
        let responseObject=Util.responseFormat();
        try {
            let bypassRestriction = await gethashValueFromRedis(SYSTEM_PROPERTY_KEY,[SYSTEM_PROPERTIES.BYPASSED_MOBILES_FROM_RESTRICTION]);
            let result=[];
            if(bypassRestriction.code=responseCode.SUCCESS && bypassRestriction.data && bypassRestriction.data.bypassedMobilesFromRegRestriction){
                let mobiles=bypassRestriction.data.bypassedMobilesFromRegRestriction;
                result=mobiles.split(',');
            }
            responseObject.code=responseCode.SUCCESS;
            responseObject.data.list=result;
            
        } catch (error) {
            throw error;
        }
        return responseObject;
    }
}
