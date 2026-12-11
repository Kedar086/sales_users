'use strict';
const {
    registrationServices
} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const registrationOtp = async (req, res) => {
    let response = Util.responseFormat(responseCode.SOME_INTERNAL_ERROR);
    try {        
        let userData = Util.getUserDataType(req.body.user);
        if (userData && userData.userDataType == 'EMAIL_ID') {
            req.body.email = userData.email
        } else if (userData && userData.userDataType == 'MOBILE_NO') {
            req.body.mobile = userData.mobile
        } else {
            response = Util.response(responseCode.INVALID_USER_TYPE,{})
            res.json(response)
            return 
        }
        if (req.body && req.body.isUserExists) {
            response = Util.response(responseCode.CASH_USER_LOGIN,{})            
            res.json(response)
            return 
        }

        if (req.body.email) {
            response = await registrationServices.sendEmailOtp(req.body);
        } else {
            response = await registrationServices.sendOtp(req.body);
        }

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'registrationOtp',
            fileName: path.basename(__filename)
        });
    }
    res.json(Util.response(response.code, response.data, response.message))
}


module.exports = registrationOtp;
/**********************/
if (require.main === module) {
    (function () {
        var req = {},
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        registrationOtp(req, res);
    })()
}