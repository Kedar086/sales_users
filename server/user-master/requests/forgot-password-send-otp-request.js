'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const Schema = Joi.object().keys({
        userId: Joi.number().required(),
        platform: Joi.string().trim().lowercase().valid('mobile', 'email').required(),
        domainKey: Joi.string().trim().allow('').default('igame.com'),
        resend: Joi.boolean().optional().default(false),
        source: Joi.string().trim().optional(),
        networkId:Joi.number().default(0),
        clientName: Joi.string().trim().default('unknown'),
        appCode:Joi.string().default("")
    });
    try {
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
       // response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}