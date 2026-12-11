'use strict';

const { logger } = require('../../utils/logger');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const utils = require('../../utils/utils');
const { deviceMasterDao, ipMasterDao, deviceIpBlockSettingLogsDao } = require('../dao-manager');
const redis = require('../../redis/redis-manager');

module.exports = class DeviceIpMasterService {

    static async updateBlockStatusInRedis(redisKey, hashKeyList, hashValue) {
        hashKeyList.map(key => {
            redis.setHash(redisKey, [key, hashValue]);
        });
    }

    static async toggleBlockSettings(reqBody) {
        let responseObject = utils.responseFormat();
        try {
            let { deviceId, ip, loginStatus, adminId, remarks } = reqBody;

            loginStatus = loginStatus == 'block' ? 'BLOCKED' : loginStatus == 'unblock' ? 'UNBLOCKED' : loginStatus;
            reqBody.loginStatus = loginStatus;
            let blockSettings = {};

            if (deviceId && deviceId.length) {
                blockSettings = await deviceMasterDao.bulkWrite(deviceId.map(id => ({
                    updateOne: {
                        filter: { deviceId: id },
                        update: { $set: { loginStatus, updatedBy: adminId, remarks } },
                        upsert: true
                    }
                })), {
                    ordered: false
                });
                await this.updateBlockStatusInRedis('deviceIdLoginStatus', deviceId, loginStatus);
            }

            if (ip && ip.length) {
                blockSettings = await ipMasterDao.bulkWrite(ip.map(ipAddress => ({
                    updateOne: {
                        filter: { ip: ipAddress },
                        update: { $set: { loginStatus, updatedBy: adminId, remarks } },
                        upsert: true
                    }
                })), {
                    ordered: false
                });
                await this.updateBlockStatusInRedis('ipLoginStatus', ip, loginStatus);
            }

            responseObject.message = responseMessage[responseCode.SETTINGS_UPDATED];
            return responseObject
        } catch (error) {
            throw error;
        }
    }

    static async insertDeviceDetails(deviceData) {
        try {
            let { deviceId, clientName, deviceVersion, loginStatus, purchaseStatus, redeemStatus, gamePlayStatus } = deviceData;
            await deviceMasterDao.findOneAndUpdate({ deviceId }, {
                clientName,
                deviceVersion,
                loginStatus,
                purchaseStatus,
                redeemStatus,
                gamePlayStatus
            }, { upsert: true, useFindAndModify: false });
        } catch (error) {
            throw error;
        }
    }

    static async getBlockedStatusData(req) {
        let responseObject = utils.responseFormat();
        try {
            let { ip, deviceId } = req.query;
            let headerColumns = [];
            let result = [];
            let query = { loginStatus: 'BLOCKED' };
            if (req.path.includes('blockedIps')) {

                headerColumns = [
                    { header: "IP", key: "ip", type: "string", isVisible: true },
                    { header: "Login Status", key: "loginStatus", type: "string", isVisible: true },
                    {
                        header: "Action", type: "action", isVisible: true, data:
                            [{"name":"Unblock","dialog":"popup","url":"/v1/user/login/ip/settings"}]
                    }
                ];
                if (ip)
                    query.ip = ip;
                result = await ipMasterDao.find(query);
            } else if (req.path.includes('blockedDeviceIds')) {

                headerColumns = [
                    { header: "Device Id", key: "deviceId", type: "string", isVisible: true },
                    { header: "Login Status", key: "loginStatus", type: "string", isVisible: true },
                    {
                        header: "Action", type: "action", isVisible: true, data:
                            [{"name":"Unblock","dialog":"popup","url":"/v1/user/login/deviceId/settings"}]
                    }
                ];
                if (deviceId)
                    query.deviceId = deviceId;
                result = await deviceMasterDao.find(query);
            }

            

            let responseData = { list: [], columns: [] };
            responseData.list = result;
            responseData.columns = headerColumns;
            responseObject = {
                code: responseCode.SUCCESS,
                data: responseData
            };
            return responseObject;
        } catch (error) {
            throw error;
        }
    }

    static async getAllBlockedIps(request) {
        let responseObject = utils.responseFormat();
        try {
            let result = await ipMasterDao.find({ loginStatus: 'BLOCKED' });
            responseObject.data = result;
            return responseObject;
        } catch (error) {
            throw error;
        }
    }

    static async logToggleBlockSettings(req, res) {
        try {
            let blockTypeData = req.body.ip || req.body.deviceId;
            let blockType = req.body.ip ? 'IP' : 'DEVICE_ID';
            let insertData = [];
            if (res.code == responseCode.SUCCESS) {
                for (let data of blockTypeData) {
                    let dataFound = {};
                    [dataFound] = (blockType == 'IP') ? await ipMasterDao.find({ ip: data }) : await deviceMasterDao.find({ deviceId: data });
                    if (dataFound) {
                        let row = {
                            reqId: req.id,
                            host: req.hostname,
                            reqIp: req.ip,
                            reqPath: req.path,
                            reqOriginalUrl: req.originalUrl,
                            reqType: req.method,
                            blockType,
                            blockTypeData: data,
                            loginStatus: req.body.loginStatus,
                            adminId: req.body.adminId,
                            reqData: JSON.stringify(req.body),
                            resData: JSON.stringify(res)
                        };
                        insertData.push(row);
                    }
                }
            } else {
                insertData.push({
                    reqId: req.id,
                    host: req.hostname,
                    reqIp: req.ip,
                    reqPath: req.path,
                    reqOriginalUrl: req.originalUrl,
                    reqType: req.method,
                    adminId: req.body.adminId,
                    reqData: JSON.stringify(req.body),
                    resData: JSON.stringify(res)
                });
            }
            await deviceIpBlockSettingLogsDao.insertMany(insertData);
            logger.info('Logs Recorded!');
        } catch (error) {
            throw error;
        }
    }

    static async getblockSettingLogs(req) {
        let responseObject = utils.responseFormat();
        try {
            let { ip, deviceId } = req.query;
            let headerColumns = [];
            let result = [];
            let query = {};
            if (req.path.includes('ip')) {

                headerColumns = [
                    { header: "IP", key: "blockTypeData", type: "string", isVisible: true },                    
                ];

                query.blockType = 'IP';
                if (ip)
                    query.blockTypeData = ip;
            } else if (req.path.includes('deviceId')) {

                headerColumns = [
                    { header: "Device Id", key: "blockTypeData", type: "string", isVisible: true },
                ];

                query.blockType = 'DEVICE_ID';
                if (deviceId)
                    query.blockTypeData = deviceId;
            }

            headerColumns.push(
                { header: "Login Status", key: "loginStatus", type: "string", isVisible: true },
            { header: "Updated At", key: "updatedAt", type: "string", isVisible: true },
            { header: "Updated By", key: "adminId", type: "string", isVisible: true });

            result = await deviceIpBlockSettingLogsDao.find(query);

            let responseData = { list: [], columns: [] };
            responseData.list = result;
            responseData.columns = headerColumns;
            responseObject = {
                code: responseCode.SUCCESS,
                data: responseData
            };

            return responseObject;
        } catch (error) {
            throw error;
        }
    }
}