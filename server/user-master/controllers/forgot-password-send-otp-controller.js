'use strict';
const {
    forgotPasswordServices
} = require('../services');

const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const forgotPasswordSendOtp = async (req, res) => {
    try {
        let response = await forgotPasswordServices.sendOtp(req.body);
        res.json(Util.response(response.code, response.data, response.message ))
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'forgotPasswordSendOtp',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error, error.message));
    }
}


module.exports = forgotPasswordSendOtp;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    //  userId: '123',
                    userId: 14,
                    platform: 'mobile',
                    source: 'igame'
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        forgotPasswordSendOtp(req, res);
    })()
}