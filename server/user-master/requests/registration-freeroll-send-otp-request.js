'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            user: Joi.string().trim().required(),
            source: Joi.string().trim().allow('').default(''),
            clientName: Joi.string().trim().default('unknown'),
            resend: Joi.boolean().optional().default(false),
            signupCode: Joi.string().trim().alphanum().default('').allow(''),
            isFreeRoll: Joi.boolean().default(false),
            appName: Joi.string().trim().default('live').allow(''),
            deviceId: Joi.string().trim().allow(''),
        });
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}