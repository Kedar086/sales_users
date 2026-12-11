'use strict';
const {campaignServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class CampaignController {
   async addCampaign(req, res){
        let responseObject;
        try {
            let response = await campaignServices.addCampaign(req.body);
            responseObject = Util.response(response.code,response.data);

        } catch (error) {
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
            logger.error({
                err: error,
                methodName: 'CampaignController',
                fileName: path.basename(__filename)
            });
        }
        res.json(responseObject);
    }

   async updateCampaign(req, res)  {
        let responseObject;
        try {
            let response = await campaignServices.updateCampaign(req.body);
            responseObject = Util.response(response.code,response.data)

        } catch (error) {
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
            logger.error({
                err: error,
                methodName: 'CampaignController',
                fileName: path.basename(__filename)
            });
        }
        res.json(responseObject);
    }

   async findAllCampaign(req, res) {
        let responseObject;
        try {
            let response = await campaignServices.findCampaign(req.query);
            let columns = [
                {header: "SNo", key: "SNo", type : 'sno', isVisible : true},
                {header: "Campaign Id", key: "_id", type : 'link', isVisible : true, url: "/cmspanel/partners/campaign-edit/"},
                {header: "Name", key: "name", type : 'string', isVisible : true},
                {header: "Dev Name", key: "devName", type : 'string', isVisible : true},
                {header: "Pixel Code On Reg", key: "pixelCodeOnReg", type : 'string', isVisible : true },
                {header: "Pixel Code On Thank", key: "pixelCodeOnThank", type : 'string', isVisible : true },
                {header: "Pixel Code On Deposit", key: "pixelCodeOnDeposit", type : 'string', isVisible : true },
                {header: "SignupCode", key: "signupCode", type : 'string', isVisible : true }
            ];
            response.data.columns = columns;
            responseObject = Util.response(response.code,response.data);
        } catch (error) {
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
            logger.error({
                err: error,
                methodName: 'CampaignController',
                fileName: path.basename(__filename)
            });
        }
        res.json(responseObject);
    }

    async findOneCampaign(req, res) {
        let responseObject;
        try {
            let response = await campaignServices.findOneCampaign(req.query);
            responseObject = Util.response(response.code,response.data)

        } catch (error) {
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
            logger.error({
                err: error,
                methodName: 'CampaignController',
                fileName: path.basename(__filename)
            });
        }
        res.json(responseObject);
    }
}

module.exports = new CampaignController();
