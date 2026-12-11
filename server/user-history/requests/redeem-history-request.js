'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

module.exports = async (request, response, next) => {
    let userId = request.query.userId || false;
    if (userId && Number(userId)) {
        return next();
    }
    response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS));
}

