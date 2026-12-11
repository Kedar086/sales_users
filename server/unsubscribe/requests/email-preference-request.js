'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next)  => {
    const baseSchema = Joi.object().keys({
        ip: Joi.string().ip(),
    });
    try {
        const extendedSchema = baseSchema.keys({
            userId: Joi.number().required(),
            updatetourney: Joi.string().trim(),
            bounsoffer: Joi.string().trim(),
            addamkt: Joi.string().trim(),
            poker: Joi.string().trim(),
            rummy: Joi.string().trim(),
            daily: Joi.string().trim(),
            week: Joi.string().trim(),
            weeklyonce: Joi.string().trim(),
            review: Joi.string().trim(),
            survey: Joi.string().trim()
        });
        request.body = await Joi.validate(request.body, extendedSchema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }

}