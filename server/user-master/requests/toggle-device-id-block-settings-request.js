'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        deviceId: Joi.array().items(Joi.string().trim()).required(),
        loginStatus: Joi.string().trim().valid('block', 'unblock').required(),
        remarks: Joi.string().optional(),
        adminId: Joi.number(),
        adminName: Joi.string()
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}