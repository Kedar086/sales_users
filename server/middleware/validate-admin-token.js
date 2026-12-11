'use strict';
const responseMessage = require('../utils/response-message');
const responseCode = require('../utils/response-code');
const constant = require('../utils/constants');
const util = require("../utils/utils");

async function validateAdminToken(request, response, next) {
    try {
        let reqParams = (request.method === 'GET') ? request.query : request.body;
        let token = request.headers['token'] || null;

        if (token === null) {
            throw new Error(401);
        }

        let resp = await util.get(constant.ADMIN_TOKEN_VALIDATE, {
            token
        });
        if (resp.respCode == 200) {
            reqParams.adminId = resp.respData.adminId;
            request.adminId=resp.respData.adminId;
            reqParams.adminName = resp.respData.adminName;
            next()
            return
        } 
        throw new Error(401);

    } catch (err) {
        if (process.env.NODE_ENV === 'development') {
            return next();
        }
        response.status(401).json({
            code: responseCode.AUTHENTICATION_FAILED,
            message: responseMessage[responseCode.AUTHENTICATION_FAILED],
            data: {}
        });
    }
}

module.exports = validateAdminToken;

/* ---------------------------------------------*/
if (require.main === module) {
    (async function () {
        // let request = {
        //     userId: 13,
        // };
    })();
}