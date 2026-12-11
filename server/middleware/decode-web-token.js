"use strict";
const config = require('../../bin/config');
const redis = require('../utils/redis-connection');
const jwt = require('jsonwebtoken');
const responseCode = require('../utils/response-code');
const responseMessage = require('../utils/response-message');
const tokenValidaty = config.session.tokenValidaty;
const tokenAuthPrefix = config.session.tokenAuthPrefix;
async function decodeWebToken(request, response, next) {
    try {
    let token=request.query.webToken || request.headers.token;
    let decode= await jwt.verify(token, config.session.SECRET);
    request.query.webToken=token;
    request.query.userId=decode.userId;
    next();
    } catch (err) {
        response.status(401).json({
            respCode: responseCode.AUTHENTICATION_FAILED,
            message: responseMessage[responseCode.AUTHENTICATION_FAILED]
        });
    }
}
module.exports = decodeWebToken;