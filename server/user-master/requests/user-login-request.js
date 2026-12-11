'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userName: Joi.string().trim().required(),
        password: Joi.string().trim().required(),
        platform: Joi.string().trim().default('Website'),
        clientName: Joi.string().trim().default('unknown'),
        sessionId: Joi.string().trim().allow('').default(''),
        deviceId: Joi.string().allow(''),
        deviceName: Joi.string().allow(''),
        osVersion: Joi.string().allow(''),
        appVersion: Joi.string().allow(''),
        appName: Joi.string().trim().default('live').allow(''),
        isFreeRoll: Joi.boolean().default(false),
        networkId: Joi.number().default(0),
        lat : Joi.number().optional(),
        long : Joi.number().optional()
    });
    
    try {
        console.log(request.body)
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        console.log("error :::::::::")
        response.json(Util.errorMessage(error.details[0]));
    }
};