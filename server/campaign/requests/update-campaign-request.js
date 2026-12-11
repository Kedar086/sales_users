'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        _id: Joi.string().trim().required(),
        name: Joi.string().trim(),
        devName: Joi.string().trim(),
        partnerId: Joi.string().trim().optional(),
        channelId: Joi.string().trim().optional(),
        pixelCodeOnReg: Joi.string().trim(),
        pixelCodeOnThank: Joi.string().trim(),
        pixelCodeOnDeposit: Joi.string().trim(),
        signupCode: Joi.string().trim().optional(),
        status: Joi.string().trim().valid('ACTIVE', 'INACTIVE'),
        updatedBy: Joi.number().integer().optional(),
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}