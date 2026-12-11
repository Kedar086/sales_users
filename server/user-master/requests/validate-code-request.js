'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {

    const schema = Joi.object().keys({
        code: Joi.string().required()
    });
    try {
        request.query = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        response.json(util.errorMessage(error.details[0]));
    }
}