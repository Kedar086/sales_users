'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            userId: Joi.number().required(),
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),
            pokerCash: Joi.string().optional().allow(''),
            pokerFreeroll: Joi.string().optional().allow('')            
        });
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}