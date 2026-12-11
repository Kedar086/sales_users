'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            userId: Joi.number().required(),
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional()      
        });
        request.body = await Joi.validate(request.query, Schema);
        next(); 
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}