'use strict';
const { registrationServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const registrationOtpCheckController = async (req, res) => {
    try {
        let params = Object.assign({ changeStatus: false }, req.query);
        let response = await registrationServices.verifyOtp(params);
        res.json(Util.responseFormat());
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'registrationOtpCheckController',
            fileName: path.basename(__filename)
        });
        if (typeof error == 'number') {
            return res.json(Util.response(error, {}));
        }
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = registrationOtpCheckController;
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
        registrationOtpCheckController(req, res);
    })()
}