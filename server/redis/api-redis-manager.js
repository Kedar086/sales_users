"use strict";
const redis = require('../utils/api-redis-connection');


//class RedisManager {
module.exports = class ApiRedisManager {
    constructor() {}

    static set(redisKey, data, validity) {
        if(redisKey==undefined || data==undefined){
            return
        }
        data = JSON.stringify(data)
        redis.set(redisKey, data);
        redis.expire(redisKey, validity);
        return
    }

    
    static incr(redisKey) {
        redis.incr(redisKey);
        return
    }

    static async get(redisKey) {
        return redis.getAsync(redisKey)
    }

    static async getKeys(redisKey) {
        return redis.keysAsync(redisKey);
    }

    static async delete(redisKey) {
        await redis.delAsync(redisKey)

    }

    static setHash(redisKey, data, validaty) {
        if(redisKey==undefined || data==undefined){
            return
        }
        redis.hmset(redisKey, data);
        //  redis.expire(redisKey, validaty);
    }

    static async getHash(redisKey, key) {
        return redis.hgetAsync(redisKey, key)
    }

    static async getHashAll(redisKey) {
        return redis.hgetallAsync(redisKey);
    }

    static async deleteHash(redisKey) {
        await redis.hdelAsync(redisKey)

    }

    static async deleteKeyByPattern(redisKey) {
        let keys = await redis.scanAsync('0', 'MATCH', redisKey);

        await redis.delAsync(keys[1])
        return

        /*  stream.on('data', function (resultKeys) {
              console.log("result:::::::::",resultKeys)
          })*/
        //   await redis.hdelAsync(redisKey)

    }
}


/*---------------------------------------------*/
if (require.main === module) {
    (async function () {

        let res = await ApiRedisManager.deleteKeyByPattern('mykey')

    })();
}