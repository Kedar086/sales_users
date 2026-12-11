'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        userName: Joi.string(),
        userId: Joi.string(),
        mobile: Joi.string(),
    }).or('userId', 'userName', 'mobile');
    try {
        request.body = await Joi.validate(request.query, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
};