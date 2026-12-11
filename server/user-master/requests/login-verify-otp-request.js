'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        userId: Joi.number().required(),
        platform: Joi.string().valid('email', 'mobile').required(),
        code: Joi.string().trim().required(),
        clientName: Joi.string().trim().default('unknown'),
        sessionId: Joi.string().trim().allow('').default(''),
        deviceId: Joi.string().allow(''),
        deviceName: Joi.string().allow(''),
        networkId: Joi.number().default(0),
        osVersion: Joi.string().allow(''),
        appVersion: Joi.string().allow(''),
        ip: Joi.string().optional(),
        lat : Joi.number().optional(),
        long : Joi.number().optional(),
        fromFreshDesk : Joi.boolean().default(false),
        source: Joi.string().allow('').default(""),
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}