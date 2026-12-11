'use strict';
const Util = require('../utils/utils');

const responseCode = require('../utils/response-code');
const config = require('../../bin/config');
const {
    API_CHECK_LIVE_USER
} = require('../utils/constants');

module.exports = async (request, response, next) => {
    try {      
        
        let parameters = (request.method === 'GET') ? request.query : request.body;
        
        parameters.isCashUser = false
        parameters.isUserExists = false
        if (parameters.appName == 'freerollUser' && !parameters.isFreeRoll) {
            let user = parameters.user

            if (parameters.userName) {
                user = parameters.userName
            }
            if (parameters.email) {
                user = parameters.email
            }
            if (parameters.mobile) {
                user = parameters.mobile
            }
            
            let checkUser = await Util.get(API_CHECK_LIVE_USER, {user})
            
            if (checkUser && checkUser.code == 200) {
                let userData =  checkUser.data || {};

                parameters = {...parameters, ...userData}
                if (request.method === 'GET') {
                    request.query= parameters
                } else {
                    request.body = parameters

                }                
                next()
            } else {
                response.json(Util.response(responseCode.SOME_INTERNAL_ERROR));
                return
            }
        } else {
            next();
        }      
        
    } catch (error) {
        response.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
};