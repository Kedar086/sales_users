'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        mobile: Joi.string().trim().regex(/^[0-9]{10}$/).required(),
        clientName: Joi.string().trim().default('unknown')
    });
    try {
        request.query = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]))
    }
};