'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            type:Joi.string().valid('SystemBlocked', 'AdminBlocked').required()	
        });
        request.body = await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}
