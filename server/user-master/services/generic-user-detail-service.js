'use strict';
const { rawQueriesDao } = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const utils = require('../../utils/utils');

module.exports = class GenericUserDetailServices{
    // Will modify in future to make it more flexible
    // getUserInfo will changen to getUserNames
    // and appropriate conditions will be added to handle data to return
    static  async getUsersInfo(requestObject){
        let responseObject=utils.response(responseCode.SUCCESS);
        try {
            let userIds = requestObject.userIds;
            let userDetails = await rawQueriesDao.getUsersInfo({ userIds });
            logger.info({
                userDetails,
                msg: 'userDetails'
            })
            responseObject.data = userDetails;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfile',
                fileName: path.basename(__filename)
            });
            responseObject = utils.response(responseCode.SOME_INTERNAL_ERROR);
        }
        return responseObject;
    }

}