'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');
 
module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({          
            name: Joi.string().optional(),
            network_id: Joi.number().optional(),
        });
        request.query = await Joi.validate(request.query, Schema);
        next();
    } catch (error) {        
        response.json(Util.errorMessage(error.details[0]));
    }
}