'use strict';
const tokenizer = require('../redis/token-manager');
const responseMessage = require('../utils/response-message');
const responseCode = require('../utils/response-code');
const config = require('../../bin/config');

async function validateUserSFSToken(request, response, next) {
    try {
        let reqParams = (request.method === 'GET') ? request.query : request.body;
        let token = request.headers['token'] || null;
        let userId = request.headers['userid'] || 0;

        if (token === null || userId == 0) {
            throw new Error(401);
        }

        let resp = await tokenizer.authenticateSfsToken(token,userId);
        if (resp != false) {
            reqParams.userId = userId;
            return next();
        }
        throw new Error(401);

    } catch (err) {
        response.status(401).json({
            code: responseCode.AUTHENTICATION_FAILED,
            msg: responseMessage[responseCode.AUTHENTICATION_FAILED]
        });
    }
}

module.exports = validateUserSFSToken;