'use strict';
const { UserAccountActionServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class UserAccountActionController {
    static async deleteAccountRequest(req, res) {
        let responseObject = {};
        try {
            logger.info({requestBody: req.body, token: req.headers.token}, '-> request')
            let response = await UserAccountActionServices.deleteAccountRequest(req.body, req.headers.token);
            responseObject = Util.response(response.code, response.data, response.message);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'deleteAccountRequest',
                fileName: path.basename(__filename)
            });
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
        }
        res.json(responseObject);
    }

    static async deleteUserAccount(req, res) {
        let responseObject = {};
        try {
            let requestBody = req.query || req.body;
            logger.info({requestBody}, '-> requestBody')
            let response = await UserAccountActionServices.deleteUserAccount(requestBody);
            responseObject = Util.response(response.code, response.data, response.message);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'deleteUserAccount',
                fileName: path.basename(__filename)
            });
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
        }
        res.json(responseObject);
    }

}

module.exports = UserAccountActionController;