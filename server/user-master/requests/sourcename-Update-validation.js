'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            userId: Joi.number().required(),
            name: Joi.string().trim().required()
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}