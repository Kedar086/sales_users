'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
const moment = require('moment');

function validateStartDateEndDate(startDate, endDate){
    if(!endDate)
    {
        return true;
    }
    let stDate = moment.unix();
    let edDate = moment.unix();
    if (startDate){
        stDate = moment.unix(startDate);
    }
    if (endDate){
        edDate = moment.unix(endDate);
    }
   
    if(!(stDate <= edDate)){
        throw new Error("startDate or end data is not valid");
    }
    return true;
}

module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        name: Joi.string().trim().required(),
        campaignId : Joi.string().trim().required(),
        spend :  Joi.number().integer().optional(),
        visits :  Joi.number().integer().optional(),
        signup :  Joi.number().integer().optional(),
        startDate :  Joi.number().integer().optional(),
        endDate :  Joi.number().integer().optional(),
        remarks : Joi.string().trim() ,
        impression : Joi.number().integer().optional(),
        click :   Joi.number().integer().optional(),
        installs : Joi.number().integer().optional(),
        signupCode : Joi.string().trim(),
        status: Joi.string().trim().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
        createdBy: Joi.number().integer().optional(),
        updatedBy: Joi.number().integer().optional(),
    });

    try {
        request.body = await Joi.validate(request.body, schema);
        if(validateStartDateEndDate(request.body.startDate,request.body.endDate)){
            next();
        }
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}