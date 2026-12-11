'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require("@hapi/joi");

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        fromDate: Joi.date().required(),
        toDate: Joi.date().required(),
        disputeRaised: Joi.number().required(),
        userId: Joi.number().integer().optional(),
        disputeId: Joi.number().integer().optional(),
    });
    try {
        request.query = await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}
