'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            newUserName: Joi.string().min(3).max(20).alphanum().trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z0-9_]*/m).required(),
            userId: Joi.number().required(),
            adminId: Joi.number().optional(),
            adminName: Joi.string().optional(),
            reason: Joi.string().required(),
            oldUserName: Joi.string().allow("").optional(),
        });
        request.body = await Joi.validate(request.body, Schema);
        next(); 
    } catch (error) {      
        console.log(error)  
        response.json(Util.errorMessage(error.details[0]));
    }
}