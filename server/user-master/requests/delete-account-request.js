'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            status: Joi.string().valid('DELETE-INITIATED', 'DELETE-REVERTED', 'DELETED').required()
        });
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}