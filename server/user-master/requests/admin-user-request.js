'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

const adminUserDetail= async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            type: Joi.string().valid('mobilePrimary','email','userId','mobileAlternative','pan','userName'),
            value: Joi.string().required(),
            clientName: Joi.string().trim().default('unknown'),
            adminId:Joi.number().optional(),
            adminName:Joi.string().optional(),
            networkId: Joi.string().optional(),
        });
        request.query = await Joi.validate(request.body, Schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}
module.exports={
    adminUserDetail
}
