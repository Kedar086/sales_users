'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        let responseObject = Util.responseFormat();
        let userName = request.body.userName;
        let regexPattern = /(^[_])|(ADDA|ADMIN|GAUSS|DELTATECH)/mi;
        if (regexPattern.test(userName)){
            responseObject = Util.response(responseCode.INVALID_USERNAME,{})
            response.json(responseObject);
            return;     
        }

        const Schema = Joi.object().keys({
            userName: Joi.string().min(3).max(20).alphanum().trim()/*.regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true})*/.regex(/^[a-zA-Z0-9_]*/m).required(),
            userId: Joi.number().required(),
            clientName:Joi.string().trim().default('unknown'),
            appName: Joi.string().trim().default('live').allow(''),
            isFreeRoll: Joi.boolean().default(false),
            avtarId: Joi.string().default('').allow(''),
        });
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}