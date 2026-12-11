'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            userId: Joi.number().required(),
          // mobile:Joi.string().trim().regex(/^[0-9]{10}$/).length(10).required(),
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),            
        });
       
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}