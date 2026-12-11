'use strict';
const { signupServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const signupUser = async (req, res) => {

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

        let responseObj = await signupServices.signup(reqParams);
        res.json(Util.response(responseObj.code, responseObj.data, responseObj.message))

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'signupUser',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error, error.message));
    }
};


module.exports = signupUser;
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
        signupUser(req, res);
    })()
}