'use strict';
const {campaignOfferServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class CampaignOfferController {
    async addCampaignOffer(req, res){
         let responseObject;
         try {
             let response = await campaignOfferServices.addCampaignOffer(req.body);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'CampaignOfferController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async updateCampaignOffer(req, res)  {
         let responseObject;
         try {
             let response = await campaignOfferServices.updateCampaignOffer(req.body);
             responseObject = Util.response(response.code,response.data)
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'CampaignOfferController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async findAllCampaignOffer(req, res) {
        let responseObject = {};
         try {
             let response = await campaignOfferServices.findAllCampaignOffer(req.query);
             let columns = [
                {header: "SNo", key: "SNo", type : 'sno',isVisible : true},
                {header: "Campaign Offer Id", key: "_id", type : 'link',isVisible : true, url: "/cmspanel/partners/campaign-offers-edit/"},
                {header: "Name", key: "name", type : 'string',isVisible : true},
                {header: "Spend", key: "spend", type : 'number',isVisible : true},
                {header: "Visits", key: "visits", type : 'number',isVisible : true},
                {header: "Signup", key: "signup", type : 'number',isVisible : true},
                {header: "Click", key: "click", type : 'number',isVisible : true},
            ];
             response.data.columns = columns;
             responseObject = Util.response(response.code, response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'CampaignOfferController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
     async findOneCampaignOffer(req, res) {
         let responseObject;
         try {
             let response = await campaignOfferServices.findOneCampaignOffer(req.query);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'CampaignOfferController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 }

module.exports = new CampaignOfferController();