'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        const schema = Joi.object().keys({
            userId: Joi.number().required(),
            blockType: Joi.number().required(),
            action: Joi.string().valid('approve', 'cancel').required(),
            blockReason: Joi.string().when('action', 
                {
                    is: 'approve', 
                    then: Joi.string().allow('', null)
                }
            ) ,
            cancellationReason: Joi.string().when('action', 
                {
                    is: 'cancel', 
                    then: Joi.string().required()
                }
            )
        });
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}
