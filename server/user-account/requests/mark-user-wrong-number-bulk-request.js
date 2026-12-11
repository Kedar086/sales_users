'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
         type: Joi.string().required().valid('csv'),
         adminId: Joi.number().required(),
         adminName: Joi.string().required(), 
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}