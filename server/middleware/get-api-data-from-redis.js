'use strict';
const redis = require("../redis/api-redis-manager");
const config = require("../../bin/config");
const Util = require('../utils/utils');
const path = require('path');
const logger = require('../utils/logger').logger;
const responseCode = require('../utils/response-code');



function getApiDataFromRedis (options={}) {
    if(!options.cacheTime){
        options.cacheTime = config.redisTimeOut;
    }

    return async function getApiFromRedis(request, response, next) {
        try {
            let redisKey = request.originalUrl || request.url;
            logger.info(redisKey, 'key:');
            let configList = await redis.get(redisKey);
            if (configList) {
                logger.info('key found');
                configList = JSON.parse(configList);
                return response.json(Util.response(responseCode.SUCCESS, configList));
            } else {
                response.sendResponse = response.send;
                response.send = (body) =>{
                    let body1 = JSON.parse(body);
                    if (body1.code === responseCode.SUCCESS) {
                        redis.set(redisKey, body1.data, options.cacheTime);
                    }
                    response.sendResponse(body)
                };
                next()
            }
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getDataFromRedis',
                fileName: path.basename(__filename)
            });
            return response.json(Util.response(responseCode.SOME_INTERNAL_ERROR));
        }
    }


}



module.exports = getApiDataFromRedis;