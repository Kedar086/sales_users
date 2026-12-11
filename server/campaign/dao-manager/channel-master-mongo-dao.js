'use strict';
const channnelMaster = require('../models/channel_master');
const MongoDao = require('./mongo-dao');

class ChannelMaster extends MongoDao {

    constructor() {
        super(channnelMaster);
    }
}

module.exports = new ChannelMaster();

