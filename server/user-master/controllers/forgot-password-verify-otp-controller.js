'use strict';
const {
    forgotPasswordServices
} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const forgotPasswordVerifyOtp = async (req, res) => {
    try {
        let response = await forgotPasswordServices.verifyOtp(req.body);
        res.json(Util.response(response.code, response.data, response.message))
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'forgotPasswordVerifyOtp',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = forgotPasswordVerifyOtp;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    //  userId: '123',
                    user: '997188278',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        forgotPasswordVerifyOtp(req, res);
    })()
}