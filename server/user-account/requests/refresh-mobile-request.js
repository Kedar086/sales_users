'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),
            mobile: Joi.string().trim().regex(/^[0-9]{10}$/).required(),
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}