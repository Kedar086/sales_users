'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        _id: Joi.string().trim().optional(),
        name: Joi.string().trim(),
        type: Joi.string().trim().valid('ONLINE', 'OFFLINE'),
        status: Joi.string().trim().valid('ACTIVE', 'INACTIVE'),
    });

    try {
        request.query = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};