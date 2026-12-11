'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        _id: Joi.string().trim().required(),
        name: Joi.string().trim(),
        channelArr : Joi.array().optional(),
        type: Joi.string().trim().valid('ONLINE', 'OFFLINE'),
        status: Joi.string().trim().valid('ACTIVE', 'INACTIVE'),
        updatedBy: Joi.number().integer().optional(),
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}