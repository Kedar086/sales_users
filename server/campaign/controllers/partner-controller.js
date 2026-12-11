'use strict';
const {partnerServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class PartnerController {
    async addPartner(req, res){
         let responseObject;
         try {
             let response = await partnerServices.addPartner(req.body);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'PartnerController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async updatePartner(req, res)  {
         let responseObject;
         try {
             let response = await partnerServices.updatePartner(req.body);
             responseObject = Util.response(response.code,response.data)
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'PartnerController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async findAllPartner(req, res) {
         let responseObject = {};
         try {
             let response = await partnerServices.findAllPartner(req.query);
             let columns = [
                {header: "SNo", key: "SNo", type : 'sno',isVisible : true},
                {header: "Partner Id", key: "_id", type : 'link',isVisible : true, url: "/cmspanel/partners/partner-edit/"},
                {header: "Name", key: "name", type : 'string',isVisible : true},
                {header: "Type", key: "type", type : 'string',isVisible : true}
            ];
             response.data.columns = columns;
             responseObject = Util.response(response.code, response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'PartnerController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
     async findOnePartner(req, res) {
         let responseObject;
         try {
             let response = await partnerServices.findOnePartner(req.query);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'PartnerController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 }

module.exports = new PartnerController();