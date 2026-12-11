'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {

    const Schema = Joi.object().keys({
        userId: Joi.number().required(),
        newPassword: Joi.string().min(20).required().options({
            language: {
                string: {
                    "required": "New password is required",
                    "min": "should be encrypted"
                }
            }
        }),
        confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().options({
            language: {
                any: {
                    "allowOnly": ' New and Confirm Passwords do not match',
                }
            }
        }),
        code: Joi.number().required(),
        source: Joi.string().trim().optional(),
        clientName: Joi.string().trim().default('unknown')
    });
    try {
        request.body = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error,error.message ||  error.details[0].message ));
    }
}