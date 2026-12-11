'use strict';
const tokenizer = require('../redis/token-manager');
const responseMessage = require('../utils/response-message');
const responseCode = require('../utils/response-code');
const validateUserToken = require('./validate-user-token');
const validateUserSFSToken = require('./validate-user-sfs-token');

async function validateUserCommonToken(request, response, next) {
    try {
        let reqParams = (request.method === 'GET') ? request.query : request.body;
        let token = request.headers['token'] || null;
        let platform =  reqParams.platform || 'web';

        if (token === null) {
            throw new Error(401);
        }
        if(platform === 'web')
        {
            validateUserToken(request, response, next);
        }
        else
        {
            validateUserSFSToken(request, response, next);
        }
    } catch (err) {
        response.status(401).json({
            respCode: responseCode.AUTHENTICATION_FAILED,
            message: responseMessage[responseCode.AUTHENTICATION_FAILED]
        });
    }
}
module.exports = validateUserCommonToken;