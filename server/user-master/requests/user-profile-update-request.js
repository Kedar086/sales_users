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
        // ip: Joi.string().ip(),
        userId: Joi.number().required(),
        firstName: Joi.string().trim(),
        lastName: Joi.string().trim(),
        gender: Joi.string().trim().valid('male','female'),
        dateOfBirth: Joi.string().trim(),
        email: Joi.string().email().trim(),
        mobile: Joi.string().trim().regex(/^[0-9]{10}$/),
        // preferredNumber: Joi.string().trim().valid('1','2'),
        // alternateNumber: Joi.string().trim().regex(/^[0-9]{10}$/),
        // pan: Joi.string().trim().regex(/^([a-zA-Z]){5}([0-9]){4}([a-zA-Z]){1}?$/),
        // callFrom: Joi.string().trim(),
        // callTo: Joi.string().trim(),
        // address: Joi.string().trim(),
        // city: Joi.string().trim(),
        // pincode: Joi.number().min(100000),
        // stateId: Joi.number(),
        // clientName: Joi.string().trim().default('unknown'),
        // appName: Joi.string().trim().default('live').allow(''),
        // isFreeRoll: Joi.boolean().default(false),
        userName: Joi.string().min(3).max(20).trim().regex(/^[_]|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z]+[a-zA-Z0-9_]*/m).default('').allow(''),
        // networkId:Joi.number().default(0),
        // userName: Joi.string().trim().when(
        //     'networkId', {
        //         is : 0 , 
        //         then : Joi.string().min(3).max(20).alphanum().trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z]+[a-zA-Z0-9_]*/m).default('').allow(''),
        //         otherwise : Joi.string().min(3).max(83).trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[A-Za-z0-9-_\u0900-\u097F]+$/m).default('').allow(''),
        //     }
        // ),
        // rakebackUser: Joi.number().default(0).optional()
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        request.body.dateOfBirth?(verifyDOb(request.body.dateOfBirth)?next():response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS,
        {},"dob is not less than 18"))):next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}