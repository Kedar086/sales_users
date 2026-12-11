'use strict';
const {
    userServices
} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const logger = require('../../utils/logger').logger;
const Joi = require('@hapi/joi');
const path = require('path');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            ip: Joi.string().trim().default(''),
            userName: Joi.string().min(3).max(20).alphanum().trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z0-9_]*/m).required().error(new Error('Enter a valid user name.')),
            clientName: Joi.string().trim().default('unknown'),
            appName: Joi.string().trim().default('live').allow(''),
            isFreeRoll: Joi.boolean().default(false),
        });
        request.query = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        if (error && !(error.details)) {
            response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error,  error.message));
        } else {
            response.json(Util.errorMessage(error.details[0]));
        }

    }
};


