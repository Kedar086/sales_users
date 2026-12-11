'use strict';
const channelMasterMongoDao= require('./channel-master-mongo-dao');
const campaignMasterMongoDao= require('./campaign-master-mongo-dao');
const campaignOfferMongoDao= require('./campaign-offer-master-mongo-dao');
const partnerMasterMongoDao= require('./partner-master-mongo-dao');

module.exports ={
    channelMasterMongoDao,
    campaignMasterMongoDao,
    campaignOfferMongoDao,
    partnerMasterMongoDao
};