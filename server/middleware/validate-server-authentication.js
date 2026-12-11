'use strict';
const logger = require('../utils/logger').logger;
const responseCode = require('../utils/response-code');
const serverAuth = require('../../bin/config').serverAuth;
const util = require('../utils/utils');

module.exports = function(request, response, next) {
    let reqParams = request.headers;

    if ((reqParams.accesskey == serverAuth.accessKey)) {
        next();
    } else {
        if (process.env.NODE_ENV === 'development') {
            return next();
        }
        logger.error('validateServerAuthentication failed', reqParams, request.ip);
        response.json(util.response(responseCode.INVALID_SERVER_AUTHENTICATION));
    }
}