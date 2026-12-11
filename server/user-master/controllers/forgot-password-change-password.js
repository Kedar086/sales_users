'use strict';
const {
    forgotPasswordServices,
} = require('../services');
const Util = require('../../utils/utils');
const Validator = require('../../utils/validator');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const Joi = require('@hapi/joi');
const path = require('path');

const forgotPasswordChangePass = async (req, res) => {
    let requestObject = req.body;
    try {
        let response = await forgotPasswordServices.updatePassword(req.body)
        res.json(Util.response(response.code, response.data, response.message));

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'forgotPasswordChangePass',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = forgotPasswordChangePass;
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
        forgotPasswordChangePass(req, res);
    })()
}