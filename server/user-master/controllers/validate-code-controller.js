'use strict';
const { signupServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const validateCode = async (req, res) => {
    try {
        let response = await signupServices.validateSignupReferCode(req.query);
        res.json(Util.response(response.code, response.data))
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'validateCode',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = validateCode;
