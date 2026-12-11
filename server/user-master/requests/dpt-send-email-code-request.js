'use strict';
const Joi = require('@hapi/joi');
const util = require('../../utils/utils');
module.exports = async (request, response, next) =>{
    
    const schema = Joi.object().keys({
        email:Joi.string().required(),
        resend: Joi.boolean().optional().default(false),
        otpType: Joi.string().optional().default('DPT')
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}