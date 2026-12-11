"use strict";
const config = require('../../bin/config');
const redis = require('../utils/redis-connection');
const redisManager = require('../redis/redis-manager')
const jwt = require('jsonwebtoken');
const tokenValidaty = config.adminSession.tokenValidaty;
const tokenAuthPrefix = config.adminSession.tokenAuthPrefix;
const secret = config.adminSession.SECRET;

module.exports = class AdminTokenManager {
    constructor() {
    }

    static async setToken({userId}) {
        try {
            let tokenValue = {
                userId
            };
            let token = jwt.sign(tokenValue, secret);

            let redisKey = tokenAuthPrefix + userId;
            let redisValue = {token: token};

            redisManager.setHash(redisKey, redisValue);
            redis.expire(redisKey, tokenValidaty);
            tokenValue.token = token;
            return tokenValue;
        } catch (e) {
            throw e
        }
    }

    static async checkToken(token) {
        try {
            let decoded = await jwt.verify(token, secret);
            console.log('validateAdminToken decoded',decoded);

            let redisKey = tokenAuthPrefix + decoded.adminId;
            redis.expire(redisKey, tokenValidaty);
            let userData = {token: ''};
            let tokenData = await redis.hgetallAsync(redisKey)
            if (tokenData) {
                userData.token = tokenData.token;
            }
            return userData;
        } catch (err) {
            // err
            throw new Error("Invalid Admin Token")
        }
    }

    static async authenticateToken(token) {
        try {
            let tokenData = await this.checkToken(token);
            if (tokenData.token == token) {
                return await jwt.verify(token, secret);
            }
            return false;
        } catch (err) {
            throw new Error("Invalid User Token");
        }
    }


    static async removeToken(token) {
        let decoded = jwt.verify(token, secret) || {};

        if ('userId' in decoded) {
            let redisKey = tokenAuthPrefix + decoded.userId;
            let redisValue = {};
            let tokenData = await redis.hgetallAsync(redisKey)
            if (tokenData) {
                redisValue.token = '';
            }

            redisManager.setHash(redisKey, redisValue);
        }
    }

    static async getUserDetails(token) {
        try {
            let decoded = await jwt.verify(token, secret);
            let redisKey = tokenAuthPrefix + decoded.userId;
            let userData = {};
            let tokenData = await redis.hgetallAsync(redisKey);
            if (tokenData) {
                userData = tokenData;
            }
            return userData;
        } catch (err) {
            throw new Error("Invalid User Token");
        }
    }
}

/*---------------------------------------------*/
if (require.main === module) {
    (async function () {
        let user = {
            userId: 13
        };
        //  let token = await TokenManager.setToken(user);
        //    console.log("token::::::::::::::::::::::", token)
        try {
            let token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjE0LCJpYXQiOjE1NzA3OTUyNjd9.Cew4rcHMdJXb6SubXKsFCXgnuWHi2dyHtEqbl50GWAc'
            let decoded = await jwt.verify(token, config.session.SECRET);
            let redisKey = tokenAuthPrefix + decoded.userId;
            let result = await redis.hgetallAsync(redisKey)
            //       let result = await new tt().checkToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjE0LCJpYXQiOjE1NzA3OTUyNjd9.Cew4rcHMdJXb6SubXKsFCXgnuWHi2dyHtEqbl50GWAc');
            console.log("result::::::::::::::::::::::", result)
        } catch (e) {
            console.log("hereeee", e)
        }

        /*  try {
              let result = await TokenManager.removeToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEzLCJpYXQiO' +
                  'jE1NjAyMzM2OTF9.c64_Ge4MJqMrFP1ZZ0QKFihLrmqXvVCWc0giAQEnjr0');
              console.log("result::::::::::::::::::::::", result)
          } catch (e) {
              console.log("hereeee", e)
          }*/


    })();
}