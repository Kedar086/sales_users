'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next)  => {
    const baseSchema = Joi.object().keys({
        ip: Joi.string().ip(),
    });
    try {
        const extendedSchema = baseSchema.keys({
            userId: Joi.number().required(),
            mail: Joi.string().trim().valid('subscribe', 'unsubscribe'),
            sms: Joi.string().trim().valid('subscribe', 'unsubscribe'),
            smsReason: Joi.string().trim().optional()
        });
        request.body = await Joi.validate(request.body, extendedSchema);
        if(!((request.body.mail) ||  request.body.sms)){
            let error = new Error();
            error.details = [];
            error.details[0] = "wrong params, either mail or sms along with smsReason shall be sent"
            throw error;
        }
        next();
    } catch (error) {
            response.json(Util.errorMessage(error.details[0]));
    }
}