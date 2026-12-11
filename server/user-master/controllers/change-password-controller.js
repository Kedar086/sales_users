'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const logger = require('../../utils/logger').logger;

const changePassword = async (req, res) => {
    let responseObject = Util.response(responseCode.PASSWORD_INCORRECT);
    try {
        let response = await services.changePasswordServices(req.body);
        responseObject = Util.response(response.code,response.data)
        if(response.code === 200){
            responseObject.message = responseMessage[responseCode.CHANGE_PASSWORD_SUCCESSFULL]
        }

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
}


module.exports = changePassword;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    userId: '123',
                    currentPassword: '15553',
                    newPassword: '155555553',
                    confirmPassword: '1555553',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        changePassword(req, res);
    })()
}