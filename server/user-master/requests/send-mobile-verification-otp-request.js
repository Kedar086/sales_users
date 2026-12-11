'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {    
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userId: Joi.number().integer(),
        alternate: Joi.boolean().required(),
        mobile: Joi.string().trim().regex(/^[0-9]{10}$/).required(),
        source: Joi.string().trim(),
        domainKey: Joi.string().trim().allow('').default('igame.com'),
        clientName: Joi.string().trim().default('unknown'),
        resend: Joi.boolean().optional().default(false),
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}