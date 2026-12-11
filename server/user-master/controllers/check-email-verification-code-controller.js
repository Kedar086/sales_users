'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const checkEmailverificationCode = async (req, res) => {

    let requestObject = req.body;
    let responseObject = {};
    try {
        let response = await services.checkEmailVerificationCodeServices(requestObject);
        responseObject = Util.response(response.code, response.data, response.message);
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'checkEmailverificationCode',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
}
module.exports = checkEmailverificationCode;
if (require.main === module) {
    let req = {
            body: {
                userId: '4',
                code: 583723
            },
            query: {}
        },
        res = {
            json: function (d) {
                console.log(d)
            }
        };
    checkEmailverificationCode(req, res)
}