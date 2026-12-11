'use strict';
const { loginServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const verifyLoginOtp = async (req, res) => {
    let responseObject = {};
    try {
        const loginPayload = { ...req.body, ip: Util.getIp(req) };
		let response = await loginServices.userLogin(loginPayload);
        responseObject = Util.response(response.code,response.data,response.message);
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'verifyLoginOtp',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = verifyLoginOtp;