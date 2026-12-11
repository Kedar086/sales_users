'use strict';
const { OtpServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class OtpController {
    static async sendOtpToUser(req, res) {
        let responseObject = {};
        try {
            logger.info({requestBody: req.body, reqPath: req.path}, '-> requestBody')
            let response = await OtpServices.sendOtp(req.body);
            responseObject = Util.response(response.code, response.data, response.message);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'sendOtpToUser',
                fileName: path.basename(__filename)
            });
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
        }
        res.json(responseObject);
    }

    static async verifyUserOtp(req, res) {
        let responseObject = {};
        try {
            logger.info({requestBody: req.body, reqPath: req.path}, '-> requestBody')
            let response = await OtpServices.verifyOtp(req.body);
            responseObject = Util.response(response.code, response.data, response.message);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'verifyUserOtp',
                fileName: path.basename(__filename)
            });
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
        }
        res.json(responseObject);
    }
}

module.exports = OtpController;