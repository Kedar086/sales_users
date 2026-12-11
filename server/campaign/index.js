'use strict';
/**
 * Created by lalit on 15/7/19.
 */

const express=require('express');
const routes=express.Router();
const controller= require('./controllers');

const validate = require('./requests');
const middleware=require('../middleware');

routes.post('/campaign/add', validate.addCampaign, controller.campaignController.addCampaign);      // todo check admin token
routes.post('/campaign/update', validate.updateCampaign, controller.campaignController.updateCampaign);
routes.get('/campaign/findOne',middleware.getApiDataFromRedis({cacheTime : 90}), validate.findCampaign, controller.campaignController.findOneCampaign);
routes.get('/campaign/findAll', validate.findCampaign, controller.campaignController.findAllCampaign);

routes.post('/channel/add',  validate.addChannel, controller.channelController.addChannel);
routes.post('/channel/update',  validate.updateChannel, controller.channelController.updateChannel);
routes.get('/channel/findOne',  validate.findChannel, controller.channelController.findOneChannel);
routes.get('/channel/findAll',  validate.findChannel, controller.channelController.findAllChannel);

routes.post('/partner/add',  validate.addPartner, controller.partnerController.addPartner);
routes.post('/partner/update',  validate.updatePartner, controller.partnerController.updatePartner);
routes.get('/partner/findOne',  validate.findPartner, controller.partnerController.findOnePartner);
routes.get('/partner/findAll',  validate.findPartner, controller.partnerController.findAllPartner);

routes.post('/campaign-offer/add',  validate.addCampaignOffer, controller.campaignOfferController.addCampaignOffer);
routes.post('/campaign-offer/update',  validate.updateCampaignOffer, controller.campaignOfferController.updateCampaignOffer);
routes.get('/campaign-offer/findOne',  validate.findCampaignOffer, controller.campaignOfferController.findOneCampaignOffer);
routes.get('/campaign-offer/findAll',  validate.findCampaignOffer, controller.campaignOfferController.findAllCampaignOffer);

module.exports= routes;