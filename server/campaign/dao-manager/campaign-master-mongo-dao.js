'use strict';
const campaignMaster = require('../models/campaign_master');
const MongoDao = require('./mongo-dao');

class CampaignMaster extends MongoDao {

    constructor() {
        super(campaignMaster);
    }
}

module.exports = new CampaignMaster();
