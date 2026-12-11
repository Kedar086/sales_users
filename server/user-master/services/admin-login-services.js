'use strict';
const {
    userDao,
    userLoginHistoryMongoDao,
} = require('../dao-manager');
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const tokenManager = require('../../redis/token-manager');
const modules = require('./modules');
const logger = require('../../utils/logger').logger;
const path = require("path");


module.exports = class LoginServices {

    static async generateToken({ userId, clientName }) {
        try {
            let token = await tokenManager.setToken({ userId, clientName,isAdmin:true });
            return token.token;

        } catch (error) {
            throw error;
        }
    }

    static async insertLoginHistory({ userId, userName, ip, userAddress, userAgent, clientName }) {
        try {
            userLoginHistoryMongoDao.insert({
                ip: ip,
                ua: userAgent,
                uid: userId,
                un: userName,
                login: new Date(),
                addr: userAddress,
                cn: clientName,
            })
        } catch (error) {
            logger.error({
                error,
                methodName: 'insertLoginHistory',
                fileName: path.basename(__filename)
            })
        }

    }

    static async login({ userName, password,ip }) {
        let response = utils.responseFormat();
        try {
            let user = await userDao.findOne({ userName }, ['id','userName', 'userId', 'isAdmin', 'email', 'password', 'status', 'lastLogin'])
            if (!user) {
                response.code = responseCode.USER_NOT_FOUND;
                return response;
            }
            if (user && user.password != password) {
                response.code = responseCode.INVALID_PASSWORD;
                return response;
            }
            if (user && user.isAdmin != 'Y') {
                response.code = responseCode.NOT_ADMIN;
                return response;
            }
            if (user && !['active', 'blocked'].includes(user.status)) {
                response.code = responseCode.NOT_ACTIVE;
                return response;
            }


            let userDetail = utils.filter(user, ['userName', 'email', 'lastLogin']);

            this.insertLoginHistory({userName,ip,userId:user.userId});

            // TODO: Replace hardcoded Main module with DB interaction
            response.data = {
                userDetail,
                modules
            };
            response.data.token = await this.generateToken(user);
            return response;
        } catch (e) {
            throw e;
        }
    }



};