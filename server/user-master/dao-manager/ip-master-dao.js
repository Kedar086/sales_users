'use strict';
const ipMaster = require('../models/ip_master');
const MongoDao = require('./mongo-dao');

class IpMaster extends MongoDao {

    constructor() {
        super(ipMaster);
    }
}

module.exports = new IpMaster();