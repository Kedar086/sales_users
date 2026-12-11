'use strict';
const {loginServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const sendOtp = async (req, res) => {
    let responseObject = {};
    try {
        let response = await loginServices.detectUser(req.body);
        responseObject = Util.response(response.code,response.data,response.message);
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'sendOtp',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = sendOtp;