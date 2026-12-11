'use strict';
const services = require('../services/update-user-profile-services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');


const sendEmailOtpCode = async (req, res) => {
    let responseObject = {};
    try {
        let response = await services.sendEmailOtp(req.body);
        responseObject = Util.response(response.code,response.data,response.message);
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'sendEmailOtpCode',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = sendEmailOtpCode;