'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Joi = require('joi');

module.exports = async(request, response, next) => {
    const schema = Joi.object().keys({
        platform: Joi.string().required().error(() => 'platform required')
    });

    // validate the request data against the schema
     Joi.validate(request.query, schema, (error, value) => {

        if (error) {
            const { details } = error; 
            const message = details.map(i => i.message).join(',');
            response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS,null, message));     
        } else {
            // send a success response if validation passes
            next();
        }
    });
}