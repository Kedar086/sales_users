'use strict';
const logger = require('../utils/logger').logger;
const responseCode = require('../utils/response-code');
const gaussToken = require('../../bin/config').gaussToken;
const util = require('../utils/utils');

module.exports = function(request, response, next) {
    let reqParams = request.headers;

    if ((reqParams.GAUSS_TOKEN == gaussToken)) {
        next();
    } else {
        if (process.env.NODE_ENV === 'development') {
            return next();
        }
        logger.error('validateServerAuthentication failed', reqParams, request.ip);
        response.json(util.response(responseCode.INVALID_SERVER_AUTHENTICATION));
    }
}