'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            ip: Joi.string(),
            userId: Joi.number().required(),
            webToken: Joi.string().trim().required(),
            clientName: Joi.string().trim().default('web')
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}