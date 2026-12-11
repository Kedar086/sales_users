'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().optional(),
        userId: Joi.number().required(),
        long: Joi.number().optional(),
        lat: Joi.number().optional(),
        clientName: Joi.string().trim().default('unknown')
    });
    try {
        request.body = await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}