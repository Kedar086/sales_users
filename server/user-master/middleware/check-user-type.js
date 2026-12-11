'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const config = require('../../../bin/config');

module.exports = async (request, response, next) => {
    try {
        if (config.isFreemiumApp) {
            let userType = Util.getUserDataType(request.body.user)
            if (userType.userDataType == 'EMAIL_ID') {
                request.body.email = userType.email
            } else if (userType.userDataType == 'MOBILE_NO') {
                request.body.mobile = userType.mobile
            } else {
                // error message
                response.json(Util.response(responseCode.INVALID_USER_TYPE));
            }
        }        
        next();
    } catch (error) {
        response.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
};