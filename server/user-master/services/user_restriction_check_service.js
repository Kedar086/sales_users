'use strict';
const {
    userRestrictionCheck,
    userRestrictionLimitHistory,
    userDao,
    userProfileDao
} = require('../dao-manager')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

module.exports = class UserRestriction {

    static async addUserRestriction(data) {
        let responseObject = utils.responseFormat();
        try {
            await userRestrictionCheck.insert(data);
            return responseObject;
        } catch (error) {
            throw error;
        }
    }    
    
    static async addUserRestrictionLimitHistory(data) {
        let responseObject = utils.responseFormat();
        try {
            await userRestrictionLimitHistory.insert(data);
            return responseObject;
        } catch (error) {
            throw error;
        }
    }

    static async updateUserRestriction(query, requestObj) {
        let response = utils.responseFormat();
        try {
            let resp = await userRestrictionCheck.update(query, requestObj)
            return response;
        } catch (error) {
            throw error;
        }
    }

    static async getUserRestrictionData({
        userId,
        action,
        user
    }) {
        let response = utils.responseFormat();
        try {
            // console.log("getUserRestrictionData userId: ",userId);
            // console.log("getUserRestrictionData action: ",action);
            // console.log("getUserRestrictionData user: ",user);
            let param = {                
                action
            };
            if (userId) {
                param.userId = parseInt(userId)
            }
            if (user) {
                param.user = user
            }
            let resp = await userRestrictionCheck.findOne(param);
            if (!resp) {
                // response.code = responseCode.SOME_INTERNAL_ERROR;
                //insert into db userid ,action ,attempt
                let dataToinsert = {
                    userId,
                    user,
                    action,
                    attempt: 0,
                    blockTime : new Date()
                }
                await userRestrictionCheck.insert(dataToinsert);
                dataToinsert.updatedAt = new Date();
                resp = dataToinsert;
            }
            response.data = resp;
            return response;
        } catch (error) {
            throw error;
        }
    }
    static async getUserId(user) {
        let response = utils.responseFormat();
        try {   
            let resp = {};
            let param = {};
            let userDataType = utils.getUserDataType(user);
            if (userDataType.userDataType == 'EMAIL_ID') {
                param = {
                    email: user,
                };
                resp = await userDao.findOne(param, ['userId']);
            } else if (userDataType.userDataType == 'MOBILE_NO') {
                let query = {
                    mobile: user
                }
                resp = await userProfileDao.findOne(query, ['userId']);
            } else if (userDataType.userDataType == 'USER_NAME') {
                let query = {
                    userName: user
                }
                resp = await userDao.findOne(query, ['userId']);
            }
            if (!resp) {
                response.code = responseCode.SOME_INTERNAL_ERROR;
            }
            response.data = resp;
           
        } catch (error) {
            response.code = responseCode.SOME_INTERNAL_ERROR;
        }
        return response;
    }

}

//module.exports = new UserRestriction();