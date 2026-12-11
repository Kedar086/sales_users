'use strict';
const { registrationServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');
const constants = require('../../utils/constants');

const registerUser = async (req, res) => {
    console.log("all req",req)
    try {
        let response = Util.responseFormat(responseCode.SUCCESS)
        let reqParams = req.body;
        if (!('ipAddress' in reqParams)) {
            reqParams.ipAddress = Util.getIp(req);
        }
        if (reqParams.user) {
            let userData = Util.getUserDataType(reqParams.user);
            
            if (userData && userData.userDataType == 'EMAIL_ID') {
                req.body.email = userData.email
            } else if (userData && userData.userDataType == 'MOBILE_NO') {
                req.body.mobile = userData.mobile
            } else {
                response = Util.response(responseCode.INVALID_USER_TYPE)
                res.json(response)
                return response
            }
        }
        let responseObj = await registrationServices.register(reqParams);
        if(responseObj.code === 200 && constants.LANDING_PAGES.includes(reqParams.source )){
            logger.info({
                "msg":"Sending sms",
                "responseCode":"2",
                "params":reqParams.source,
                "ticket":constants.LANDING_PAGE_TICKET
            })
            await Util.sendEventSms({
                type:"TICKET_SMS",
                userId:responseObj.data.userId,
                templateData:{
                    "ticket":constants.LANDING_PAGE_TICKET
                }
            })
        }
        if(responseObj.code === 200){
            logger.info({
                "msg":"Sending sms",
                "responseCode":"1",
                "params":reqParams.source,
            })
            await Util.sendEventSms({
                type:constants.MESSAGE_VARIANTS.sms_types.register,
                userId:responseObj.data.userId,
            })
        }
        res.json(Util.response(responseObj.code, responseObj.data, responseObj.message))

    } catch (error) {        
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'registerUser',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR,error, error.message));
    }
};


module.exports = registerUser;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
        },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        registerUser(req, res);
    })()
}