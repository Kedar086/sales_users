'use strict';
const { registrationServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const registrationOtp = async (req, res) => {
    let response = Util.responseFormat(responseCode.SOME_INTERNAL_ERROR);
    try {
        response = await registrationServices.sendOtp(req.body);
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'registrationOtp',
            fileName: path.basename(__filename)
        });
    }
    res.json(Util.response(response.code, response.data , response.message))
}


module.exports = registrationOtp;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
        },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        registrationOtp(req, res);
    })()
}