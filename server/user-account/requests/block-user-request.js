'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
const { join } = require('path');


module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        remarks: Joi.string().required(),
        reason: Joi.string().optional(),
        status:Joi.string().required(),
        blockType: Joi.string().when('status', 
            {
                is: 'active', 
                then: Joi.string()
            }
        ) ,
        blockType: Joi.string().when('status', 
            {
                is: 'block', 
                then: Joi.string().valid('1','2','3').required()
            }
        ),
        fromDate: Joi.date().when('blockType', 
            {
                is: 2, 
                then: Joi.date().required()
            }
        ) ,
        toDate: Joi.date().when('blockType', 
            {
                is: 2, 
                then: Joi.date().required()
            }
        ),
         type: Joi.string().required().valid('userId','csv'),
         userId: Joi.number().when('type',
            {
                is: "userId",
                then: Joi.number().required()
            }
         )
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}
