"use strict";
const config = require('../../bin/config');
const utils = require('../utils/utils');
const redisManager = require('../redis/api-redis-manager');
//const moment = require('moment');
const responseCode = require('../utils/response-code');
const responseMessage = require('../utils/response-message');

let allowedAttempt = config.allowedAttempt
let timeToBlock = config.timeToBlock
const logger = require('../utils/logger').logger;
const path = require('path');
const moment = require('moment-timezone');

function userRestrictionCheckRedis(options = {}) {

    return async function restrictionCheck(request, response, next) {
        try {
            let requestParams = request.body;
            if (!options.activityType) {
                return next();                 
            } 
            let resp = await getUserRestrictionCheckRedis(requestParams, options)
            if (resp.code == responseCode.SUCCESS) {               
                return next();
            } else {
                return response.json(resp);
            }

        } catch (error) {
            logger.error({
                err: error,
                stack: error.stack,
                methodName: 'restrictionCheck',
                fileName: path.basename(__filename),
            });
            return response.json(utils.response(responseCode.SOME_INTERNAL_ERROR));
        }
    };
}


async function getUserRestrictionCheckRedis(params, options) {
    let response = utils.responseFormat(responseCode.SUCCESS)
    try {
        let key = params.mobile;
       
        let redisKey = 'restrict_' +  key          
        let checkCount = await redisManager.get(redisKey) || 0
        checkCount = parseInt(checkCount);
        if (checkCount >= allowedAttempt[options.activityType]) {    
            response.code = responseCode.MULTIPLE_ATTEMPT 
            response.message = responseMessage[responseCode.MULTIPLE_ATTEMPT]   
                          
            return response
        } else {
            if (checkCount == 0) {
                let count = parseInt(checkCount) + 1
                redisManager.set(redisKey, count,timeToBlock[options.activityType]) 
            } else {
                redisManager.incr(redisKey) 
            }
            
            return response
        }

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getUserRestrictionCheckRedis',
            fileName: path.basename(__filename),
        });

        return response
    }

}


module.exports = userRestrictionCheckRedis;

if (require.main === module) {

    (function () {
        console.log("seneca::::::::", seneca)
        seneca.push({
            userId: 2429577
        }, 'registration')
    })()
}