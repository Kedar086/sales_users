'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),
            id: Joi.number().required(),
            ticketName: Joi.string().optional(),
            cronDate: Joi.string().optional(),
            hours: Joi.number().optional(),
            minutes: Joi.number().optional(),
            priority: Joi.number().optional()

        });
        request.query = await Joi.validate(request.query, Schema);
        next();
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}