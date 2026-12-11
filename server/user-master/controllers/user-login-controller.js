'use strict';
const {
    loginServices
} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const constants = require('../../utils/constants');

const userLogin = async (req, res) => {
    console.log({req})
    let responseObject = Util.response(responseCode.AUTHENTICATION_FAILED);

    try {
        const isV2 =
			req.path.split('/')[1] === 'login-v2' ||
			req.path.split('/')?.[2]?.toLowerCase() === 'verifyOtp-V2'.toLowerCase();
		let reqParams = req.body;
        console.log('req.body:', req.body);
        console.log('userLogin -> cookies:', req.cookies);
        console.log('Signed Cookies: ', req.signedCookies)
        console.log('userLogin -> sessionId:', req.cookies.sessionId);
        reqParams.session_id = req.cookies.sessionId || '';
        console.log('reqParams:', reqParams);

        if (reqParams && reqParams.isCashUser) {
            responseObject = Util.response(responseCode.CASH_USER_LOGIN)
        } else {
            if (!('ip' in reqParams)) {
                reqParams.ip = Util.getIp(req);
            }
            reqParams.isV2 = isV2
            let response = await loginServices.userLogin(reqParams);
            logger.info({
                "userSource":reqParams.source
            })
            if( response.code === 200 && constants.LANDING_PAGES.includes(reqParams.source)){
                logger.info({
                    "msg":"Sending sms",
                    "responseCode":"2",
                    "params":reqParams.source,
                    "ticket":constants.LANDING_PAGE_TICKET
                })
                await Util.sendEventSms({
                    type:"TICKET_SMS",
                    userId:reqParams.userId,
                    templateData:{
                        ticket:constants.LANDING_PAGE_TICKET
                    }
                    
                })
            }
            responseObject = Util.response(response.code, response.data,response.message);
        }

        // let response = await loginServices.userLogin(reqParams);
        // responseObject = Util.response(response.code, response.data,response.message);
    } catch (error) {
        logger.error({
            error,
            stack : error.stack,
            methodName: 'userLogin',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }

    res.json(responseObject);

};


module.exports = userLogin;


/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    userName: 'mohit',
                    password: '12345678',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        userLogin(req, res);
    })()
}