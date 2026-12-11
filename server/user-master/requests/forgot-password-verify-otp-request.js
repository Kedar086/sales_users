'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
module.exports = async (request, response, next) => {
    const Schema = Joi.object().keys({
        userId: Joi.number().required(),
        platform: Joi.string().trim().lowercase().valid('mobile', 'email').required(),
        code: Joi.number().required(),
        source: Joi.string().trim().optional(),
        clientName: Joi.string().trim().default('unknown'),
    });
    try {
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}