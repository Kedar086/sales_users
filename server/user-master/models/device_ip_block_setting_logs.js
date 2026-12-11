'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const deviceIpBlockSettingLogsSchema = new mongoose.Schema({
    reqId: String,
    host: String,
    reqIp: String,
    reqPath: String,
    reqOriginalUrl: String,
    reqType: String,
    blockType: {type: String, enum: ['IP', 'DEVICE_ID']},
    blockTypeData: String,
    loginStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    purchaseStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    redeemStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    gamePlayStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    adminId: Number,
    reqData: String,
    resData: String
    
}, {
    timestamps: true
});

module.exports = userConnection.model('deviceIpBlockSettingLogs', deviceIpBlockSettingLogsSchema, "device_ip_block_setting_logs");
