'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {

    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userId: Joi.number().integer().required(),
        code: Joi.number().integer().required(),
        alternate: Joi.boolean().required(),
        clientName: Joi.string().trim().default('unknown')
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}