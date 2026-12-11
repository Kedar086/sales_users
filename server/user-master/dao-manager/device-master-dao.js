'use strict';
const deviceMaster = require('../models/device_master');
const MongoDao = require('./mongo-dao');

class DeviceMaster extends MongoDao {

    constructor() {
        super(deviceMaster);
    }
}

module.exports = new DeviceMaster();