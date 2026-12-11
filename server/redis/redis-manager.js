"use strict";
const redis = require('../utils/redis-connection');

//class RedisManager {
module.exports = class RedisManager {
    constructor() {}

    static set(redisKey, data, validity) {
        if (redisKey && data) {
			redis.set(redisKey, JSON.stringify(data));
			redis.expire(redisKey, validity);
		}
		return;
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

    static gethmHash(redisKey, data) {
       return  redis.hmgetAsync(redisKey, data);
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
}


/*---------------------------------------------*/
if (require.main === module) {
    (async function () {

    })();
}