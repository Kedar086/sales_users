'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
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
            avtarId: Joi.string(),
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
            referCode :  Joi.string().trim().allow('').optional(),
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
            rakebackUser: Joi.number().default(0).optional()
        }).pattern(/./, Joi.any());
        request.body = await Joi.validate(reqObj, Schema);        
        request.body.ip = Util.getIp(request);
        next();
    } catch (error) {    
        console.log("Error :: ",error.message)  
        console.log("error:  ", error);  
        response.json(Util.errorMessage(error.details[0]));
    }
};


if (require.main === module) {
    (function () {
        let headers =  { 
            'request-id': '6939b6ec42d045f9f0a0706367b16e87',
           host: 'www.igame.com',        
           connection: 'close',        
           'x-real-ip': '172.31.36.54',        
           'x-forwarded-for': '157.43.217.77',        
           'x-forwarded-proto': 'https',        
           'x-forwarded-port': '443',        
           'x-amzn-trace-id': 'Root=1-5eff6650-03f49964bf8a4c74f25227c0',        
           'user-agent': 'Amazon CloudFront',        
           'x-amz-cf-id': 'WHS6xHIotJ_81xPXbu141v4-8dWKx5Twq3a0_y6XjCLytlusWNoXTA==',        
           via:'1.1 dd99d294adcaea3bc3936d06d3f15fa0.cloudfront.net (CloudFront)',        
           'accept-encoding': 'gzip',        
           igametoken: '#F0rce0ne' }
        let red = {
            headers
        }
       let ip = Util.getIp(red);
       console.log("ip:::::;",ip);
     
    })()
}