'use strict';
const deviceUserMapping = require('../models/device_user_mapping');
const MongoDao = require('./mongo-dao');

class DeviceUserMapping extends MongoDao {

    constructor() {
        super(deviceUserMapping);
    }
}

module.exports = new DeviceUserMapping();