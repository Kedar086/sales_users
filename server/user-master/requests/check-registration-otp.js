'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            ip: Joi.string(),
            mobile: Joi.string().trim().regex(/^[0-9]{10}$/).required(),
            otp: Joi.string().trim().regex(/^[0-9]{6}$/).required(),
            source: Joi.string().trim().default(''),
        });
        request.query = await Joi.validate(request.query, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}