'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {

        const baseSchema = Joi.object().keys({
            ip: Joi.string().ip(),
            userId: Joi.number().required(),
            docType: Joi.number().required(),
            idNumber: Joi.number().required(),
            fromPage: Joi.string().required(),
        });


        const imageSchema= Joi.object().keys({
            image: Joi.any(),
        })

        request.body = await Joi.validate(request.body, baseSchema);
        request.files= await Joi.validate(request.files, imageSchema);
        request.body.imageFile=request.files.image;
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}