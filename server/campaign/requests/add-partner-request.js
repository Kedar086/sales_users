'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        name: Joi.string().trim().required(),
        channelArr : Joi.array().optional(),
        type: Joi.string().trim().valid('ONLINE', 'OFFLINE').default('ONLINE'),
        status: Joi.string().trim().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
        createdBy: Joi.number().integer().optional(),
        updatedBy: Joi.number().integer().optional(),
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}