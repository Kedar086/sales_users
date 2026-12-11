'use strict';
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
    try {
        let reqObj = Util.convertToCamelcase(request.body)
        Joi.object().keys({}).unknown(true)
        const Schema = Joi.object().keys({
            mobile: Joi.string().trim().regex(/^[0-9]{10}$/).default('').allow(''),
            otp: Joi.string().trim().regex(/^[0-9]{6}$/).required(),
            networkId: Joi.number().default(0),         // 0 means igame user
            userName: Joi.string().trim().when(
                'networkId', {
                    is : 0 , 
                    then : Joi.string().min(3).max(20).alphanum().trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z]+[a-zA-Z0-9_]*/m).default('').allow(''),
                    otherwise : Joi.string().min(3).max(83).trim().regex(/(^[_])|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[A-Za-z0-9-_\u0900-\u097F]+$/m).default('').allow(''),
                }
            ),
        //    userName: Joi.string().min(3).max(20).alphanum().trim().regex(/^[_]|(ADDA|ADMIN|GAUSS)/mi, {invert: true}).regex(/^[a-zA-Z]+[a-zA-Z0-9_]*/m).default('').allow(''),
            user: Joi.string().trim().allow(''),
            password: Joi.string().trim().default('').allow(''),
            email: Joi.string().trim().default('').allow(''),
            source: Joi.string().trim().default('').allow(''),
            utmCampaign: Joi.string().trim().default('').allow(''),
            utmSource: Joi.string().trim().default('').allow(''),
            utmContent: Joi.string().trim().default('').allow(''),
            utmKeyword: Joi.string().trim().default('').allow(''),
            utmMatchtype: Joi.string().trim().default('').allow(''),
            utmDevice: Joi.string().trim().default('').allow(''),
            utmAdgroup: Joi.string().trim().default('').allow(''),
            utmCreative: Joi.string().trim().default('').allow(''),
            utmPlacement: Joi.string().trim().default('').allow(''),
            utmAdposition: Joi.string().trim().default('').allow(''),
            utmMedium: Joi.string().trim().default('').allow(''),
            signupCode: Joi.string().trim().alphanum().default('').allow(''),
            referrer: Joi.string().trim().default('').allow(''),
            referCode :  Joi.string().trim().default('').allow(''),
            appName: Joi.string().trim().default('live').allow(''),
            widgetName: Joi.string().trim().default('').allow(''),
            ipAddress: Joi.string().trim(),
            clientName: Joi.string().trim().default('unknown'),
            isFreeRoll: Joi.boolean().default(false),
            deviceId: Joi.string().trim().allow(''),
            appFlyerId: Joi.string().trim().allow('').default(''),
            referralUrl: Joi.string().trim().allow('').default(''),
            domainKey: Joi.string().trim().allow('').default(''),
            sessionId: Joi.string().trim().allow(''),
            transactionId: Joi.string().trim().allow(''),
            rakebackUser: Joi.number().default(0).optional(),
            passportNumber: Joi.string().default('').allow(''),
            //bypassKyc: Joi.string().default(true)
        }).pattern(/./, Joi.any());
        request.body = await Joi.validate(reqObj, Schema);        
        request.body.ip = Util.getIp(request);
        next();
    } catch (error) {      
        console.log("error:  ", error);  
        response.json(Util.errorMessage(error.details[0]));
    }
};