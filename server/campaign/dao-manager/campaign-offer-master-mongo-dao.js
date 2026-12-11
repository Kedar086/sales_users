'use strict';
const campaignOffer = require('../models/campaign_offer');
const MongoDao = require('./mongo-dao');

class CampaignOffer extends MongoDao {

    constructor() {
        super(campaignOffer);
    }
}

module.exports = new CampaignOffer();

