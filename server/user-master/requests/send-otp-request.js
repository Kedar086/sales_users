'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            user: Joi.string().required(),
            source: Joi.string().trim().default(''),
            domainKey: Joi.string().trim().allow('').default('igaming.com'),
            clientName: Joi.string().trim().default('unknown'),
            resend: Joi.boolean().optional().default(false),
            signupCode: Joi.string().trim().default('').allow(''),
            deviceId: Joi.string().trim().default('').allow(''),
            reqFrom: Joi.string().valid('LOGIN', 'SIGNUP','FRESHDESK').optional(),
            networkId: Joi.number().default(0),  
            appCode:Joi.string().default(""),
            appFlyerId:Joi.string().optional()
        });
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}