'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            userId: Joi.number().required(),
            adminId: Joi.number().required(),
            adminName: Joi.string().required(),
           email:  Joi.string().email().trim().required(),            
        });
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}