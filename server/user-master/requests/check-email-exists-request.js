'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            ip: Joi.string().ip(),
            email: Joi.string().email().trim().required(),
            clientName:Joi.string().trim().default('unknown')
        });
        request.query = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
};