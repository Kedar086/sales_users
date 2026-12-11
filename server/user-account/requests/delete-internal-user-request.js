'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            adminId: Joi.number().optional(), //from headers
            adminName: Joi.string().optional(), //from headers
            userName: Joi.string().required(),       
        });
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}