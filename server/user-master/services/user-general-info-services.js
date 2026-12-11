'use strict';
const {
    userGeneralInfoDao
} = require('../dao-manager');
const Utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');

module.exports = class userGeneralInfoServices {
    constructor() { }


    static async get({ userId }) {
        try {
            let response = Utils.responseFormat(responseCode.USER_NOT_FOUND);
            let info = await userGeneralInfoDao.findOne({ userId });
            if (info) {
                response.data = info;
                response.code = responseCode.SUCCESS;
            }
            return response;
        } catch (error) {
            throw error;
        }
    }

    static async set(userId, data) {
        try {
            let response = Utils.responseFormat(responseCode.USER_NOT_FOUND);
            let info = await userGeneralInfoDao.updateOrCreate({userId}, data);
            if (info) {
                response.data = info;
                response.code = responseCode.SUCCESS;
            }
            return response;
        } catch (error) {
            throw error;
        }
    }
}