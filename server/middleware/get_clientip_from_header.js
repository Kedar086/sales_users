'use strict';
const logger = require('../utils/logger.js').logger;
const Utils = require('../utils/utils');
const responseCode = require('../utils/response-code');

async function getClientIpFromHeader(request, response, next) {

    try {
        let reqParams = (request.method === 'GET') ? request.query : request.body;
        reqParams.clientIp = Utils.getIp(request)
        // reqParams.clientIp = request.headers['x-forwarded-for'] ||
        // request.connection.remoteAddress ||
        // request.socket.remoteAddress ||
        // (request.connection.socket ? request.connection.socket.remoteAddress : null);
        return next();

    } catch (err) {
        response.json(Utils.response(responseCode.SOME_INTERNAL_ERROR));  
    }
}

module.exports = getClientIpFromHeader;
