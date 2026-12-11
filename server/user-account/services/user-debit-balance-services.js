'use strict';
const {
    rawQueriesDao,
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const getUserDebitBalance = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {
        let userId = requestObject.userId;
        let data = await rawQueriesDao.getUserDebitBalance(userId);
        
        responseObject.code = responseCode.SUCCESS;
        responseObject.data.list = data;
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = getUserDebitBalance;