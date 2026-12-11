'use strict';
const services = require('../services');
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const Joi = require('@hapi/joi');
const path = require('path');
const constant = require('../../utils/constants');

const checkMobileVerificationCode = async (req, res) => {

    let requestObject = req.body;
    let responseObject = {};
    try {
        let response = await services.checkMobileOtpCodeServices(requestObject);
        responseObject = util.response(response.code, response.data, response.message);
    } catch (error) {
        logger.error({
            error: error,
            stack: error.stack,
            methodName: 'checkMobileVerificationCode',
            fileName: path.basename(__filename)
        });
        responseObject = util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
}
module.exports = checkMobileVerificationCode;

if (require.main === module) {
    let req = {
            body: {
                userId: 14,
                code: 537239,
                alternate: true
            },
            query: {}
        },
        res = {
            json: function (d) {
                console.log(d)
            }
        };
    checkMobileVerificationCode(req, res)
}