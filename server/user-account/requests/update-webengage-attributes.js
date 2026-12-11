'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

const updateWebengageAttributes = async (request, response, next) => {
    const schema = Joi.object().keys({
        userId: Joi.number().integer().required(),
        systemAttributes: Joi.object().optional(),
        customAttributes: Joi.object().optional()
    });
    try {
        await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};


module.exports = {
    updateWebengageAttributes,
};