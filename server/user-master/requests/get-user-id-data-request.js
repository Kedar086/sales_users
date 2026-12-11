'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            userIds: Joi.array().items(Joi.number().required()).required()
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {        
        response.json(error.details[0]);
    }
}