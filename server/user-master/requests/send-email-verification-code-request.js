'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
const { string } = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userId: Joi.number().integer().required(),
        clientName: Joi.string().trim().default('unknown'),
        resend: Joi.boolean().optional().default(false),
        email:Joi.string().required(),       
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}