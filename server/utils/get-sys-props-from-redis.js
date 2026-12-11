'use strict';
const chalk = require('chalk');
const path = require('path');
const redis = require('../redis/redis-manager')
const logger = require('../utils/logger').logger;
const responseCode = require('../utils/response-code');
const Util = require('../utils/utils');
const constant = require('../utils/constants');

async function gethashValueFromRedis(rediskey,hashkeyList) { 
  let responseObject = {},keysNotFound=[],keysFound=[], json={};
  try {
      logger.info(rediskey, 'key:');

        let dd = await redis.gethmHash(rediskey,hashkeyList);
        console.log("hmget",dd);
        let count=0;
        if(dd)
        {
            dd.map(e=>
            {
              if(e)
              {
                json[hashkeyList[count]]=e;
              }
              else
              {
                keysNotFound.push(hashkeyList[count]);
              }
              count++;
            });
        }
        else
        {
            keysNotFound = hashkeyList; 
        }

      if (Object.keys(json).length === hashkeyList.length) {
        console.log(chalk.green("all hash keys are found"))
        responseObject = Util.response(responseCode.SUCCESS,json);
      } else {
        console.log(chalk.red("hashValue ",keysNotFound))
        let dataRequest = { list : keysNotFound};
        let hashValue = await Util.post(constant.SYSTEM_PROPERTY_URL, dataRequest, true);
        if(hashValue.code === 200 && hashValue.data && hashValue.message ==='Success')
        {
          keysNotFound = hashValue.data;
        }else
        {
          logger.error({
            err: hashValue.message,
            methodName: 'getConfigDataFromRedis',
            fileName: path.basename(__filename),
          });

        responseObject = Util.response(hashValue.code,hashValue.message);
        return responseObject;
        }
    
    }
  const mergeResult = {...json, ...keysNotFound}
  responseObject = Util.response(responseCode.SUCCESS,mergeResult);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'getConfigDataFromRedis',
      fileName: path.basename(__filename),
    });
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
  }
  return responseObject;
}


module.exports = gethashValueFromRedis;
