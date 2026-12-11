'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const responseMessage = require('../../utils/response-message');

const verifyMobileOtp = async (req, res) => {
    let responseObject = {};
    try {
        let response = await services.verifyMobileOtp(req.body);
        responseObject = Util.response(response.code,response.data);
        if(response.code === 200){
            responseObject.message = responseMessage[responseCode.OTP_VERIFIED_SUCCESSFULL]
        }
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'sendMobileOtp',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = verifyMobileOtp;