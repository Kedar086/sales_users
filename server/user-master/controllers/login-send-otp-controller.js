'use strict';
const {forgotPasswordServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const loginSendOtp = async (req, res) => {
    let responseObject = {};
    try {
        let response = await forgotPasswordServices.loginSendOtp(req.body);
        responseObject = Util.response(response.code, response.data, response.message);
    } catch (error) {
        console.log('error:', error);
        logger.error({
            error: error,
            methodName: 'loginSendOtp',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = loginSendOtp;