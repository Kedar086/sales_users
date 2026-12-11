'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            ip: Joi.string(),
            adminId: Joi.number().required(),
            moduleId: Joi.number().required(),
            clientName: Joi.string().trim().default('unknown')
        });
        request.query = await Joi.validate(request.query, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}