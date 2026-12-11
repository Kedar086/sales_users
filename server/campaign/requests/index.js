'use strict';

const addCampaign = require('./add-campaign-request');
const updateCampaign = require('./update-campaign-request');
const findCampaign = require('./find-campaign-request');
const addChannel = require('./add-channel-request');
const updateChannel = require('./update-channel-request');
const findChannel = require('./find-channel-request');
const addPartner = require('./add-partner-request');
const updatePartner = require('./update-partner-request');
const findPartner = require('./find-partner-request');
const addCampaignOffer = require('./add-campaign-offer-request');
const updateCampaignOffer = require('./update-campaign-offer-request');
const findCampaignOffer = require('./find-campaign-offer-request');

module.exports = {
    addCampaign,
    updateCampaign,
    findCampaign,
    addChannel,
    updateChannel,
    findChannel,
    addPartner,
    updatePartner,
    findPartner,
    addCampaignOffer,
    updateCampaignOffer,
    findCampaignOffer,
}