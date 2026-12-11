'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            ip: Joi.string(),
            userId: Joi.number().required(),
            amount: Joi.number().required(),
            platform: Joi.string(),
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}