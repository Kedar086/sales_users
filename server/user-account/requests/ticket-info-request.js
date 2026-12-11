'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

async function validate(request, response, next) {
    let userId = request.query.userId || false;
    if (userId && Number(userId)) {
        return next();
    }
    response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS));
}

module.exports = validate;

//