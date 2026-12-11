'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            userId: Joi.number().required(),
            module: Joi.string().uppercase().trim().valid('RESPONSIBLE_GAMING', 'DELETE_ACCOUNT').required(),
            resend: Joi.boolean().optional().default(false)
        });
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}