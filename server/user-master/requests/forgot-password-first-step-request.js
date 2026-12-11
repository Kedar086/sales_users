'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const Schema = Joi.object().keys({
        user: Joi.string().trim().required(),
        source: Joi.string().trim().optional(),
        clientName : Joi.string().trim().default('unknown'),
        appName: Joi.string().trim().default('live').allow(''),
        networkId:Joi.number().default(0)
    });
    try {
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}