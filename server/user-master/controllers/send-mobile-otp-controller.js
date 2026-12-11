'use strict';
const services = require('../services');
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const Joi = require('@hapi/joi');
const path = require('path');
const constant = require('../../utils/constants');


const sendMobileVerification = async (req, res) => {
    try {
        let response = await services.sendMobileOtpCodeServices(req.body);
        res.json(util.response(response.code, response.data,response.message));
    } catch (error) {
        logger.error({
            error: error,
            stack: error.stack,
            methodName: 'sendMobileVerification',
            fileName: path.basename(__filename)
        });
        res.json(util.response(responseCode.SOME_INTERNAL_ERROR, []));
    }
}
module.exports = sendMobileVerification;

if (require.main === module) {
    let req = {
            body: {
                userId: '14',
                alternate: false,
                source: 'igamelive'
            },
            query: {}
        },
        res = {
            json: function (d) {
                console.log(d)
            }
        };
    sendMobileVerification(req, res)
}