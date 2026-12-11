'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
const { allow } = require('@hapi/joi');
const { join } = require('path');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({           
            userId: Joi.number().required(),
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),
            mail:  Joi.string().allow(''),            
            sms:  Joi.string().allow('').when('mail' , {is : '', then : Joi.string()}),            
            status:  Joi.number().required(),            
        });
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {       
        response.json(Util.errorMessage(error.details[0]));
    }
}