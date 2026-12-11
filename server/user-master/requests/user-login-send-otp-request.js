'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        user: Joi.string().required(),
        clientName: Joi.string().default('unknown'),
        resend: Joi.boolean().optional().default(false),
        networkId: Joi.number().default(0)
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}