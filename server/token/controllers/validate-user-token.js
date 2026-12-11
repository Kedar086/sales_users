'use strict';
const tokenizer = require('../../redis/token-manager');
const responseMessage = require('../../utils/response-message');
const responseCode = require('../../utils/response-code');
const config = require('../../../bin/config');
const logger = require('../../utils/logger').logger;

async function validateUserToken(request, response, next) {
    const reqParams = request.query;
    reqParams.token = reqParams.token || request.headers['token'];

    if (typeof reqParams.token === "undefined" || reqParams.token === null) return response.status(401).json({
        respCode: responseCode.AUTHENTICATION_FAILED,
        message: responseMessage[responseCode.AUTHENTICATION_FAILED]
    });

    try {
        let resp = await tokenizer.authenticateToken(reqParams.token);
        if (resp != false) {
           // reqParams.userId = resp.userId;
            return response.json({
                respCode: responseCode.SUCCESS,
                message: responseMessage[responseCode.SUCCESS],
                respData: resp
            });
        } else {
            return response.status(401).json({
                respCode: responseCode.AUTHENTICATION_FAILED,
                message: responseMessage[responseCode.AUTHENTICATION_FAILED]
            })
        }

    } catch (err) {
        response.status(401).json({
            respCode: responseCode.AUTHENTICATION_FAILED,
            message: responseMessage[responseCode.AUTHENTICATION_FAILED]
        })
    }
}

module.exports = validateUserToken;


/*---------------------------------------------*/
if (require.main === module) {
    (async function () {
        let request = {
            userId: 13
        }
        //  let token = await TokenManager.setToken(user);
        // console.log("token::::::::::::::::::::::", token)


    })();
}