'use strict';
const {
    rawQueriesDao,
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getUserDetailsForFreemium = async ({userId}) => {
    try {
        let response = Util.responseFormat(responseCode.USER_NOT_FOUND);
        let details = await rawQueriesDao.getUserDetailsForFreemium({userId});
                
        if (details) {
            response.data = details;
            response.code = responseCode.SUCCESS;
        }
        return response
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'getUserDetailsForFreemium',
            fileName: path.basename(__filename)
        });
        throw error;
    }

};

module.exports = getUserDetailsForFreemium;