'use strict';
const deviceIpBlockSettingLogs = require('../models/device_ip_block_setting_logs');
const MongoDao = require('./mongo-dao');

class DeviceIpBlockSettingLogs extends MongoDao {

    constructor() {
        super(deviceIpBlockSettingLogs);
    }
}

module.exports = new DeviceIpBlockSettingLogs();