'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');
const moment = require("moment");
const verifyDOb = (dob)=>{
    let birthday = moment(dob);
    let age = moment().diff(birthday._d, 'years');
    if(age>=18){
        return true;
    }else{
        return false;
    }
}
module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userId: Joi.number().required(),
        firstName: Joi.string().trim(),
        lastName: Joi.string().trim(),
        dateOfBirth: Joi.string(),
        
        
    });
    try {
        
        request.body = await Joi.validate(request.body, schema);
        request.body.dateOfBirth?(verifyDOb(request.body.dateOfBirth)?next():response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS,
        {},"dob is not less than 18"))):next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}