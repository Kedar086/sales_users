'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        userId: Joi.number().required(),
        module: Joi.string().uppercase().trim().valid('RESPONSIBLE_GAMING', 'DELETE_ACCOUNT').required(),
        code: Joi.string().trim().required()
    });
    try {
        delete request.body.token;
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}