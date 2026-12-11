'use strict';
const {channelServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class ChannelController {
    async addChannel(req, res){
         let responseObject;
         try {
             let response = await channelServices.addChannel(req.body);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'ChannelController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async updateChannel(req, res)  {
         let responseObject;
         try {
             let response = await channelServices.updateChannel(req.body);
             responseObject = Util.response(response.code,response.data)
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'ChannelController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
    async findAllChannel(req, res) {
        let responseObject = {};
         try {
             let response = await channelServices.findAllChannel(req.query);

             let columns = [
                {header: "SNo", key: "SNo", type : 'sno',isVisible : true},
                {header: "Channel Id", key: "_id", type : 'link',isVisible : true, url: "/cmspanel/partners/channel-edit/"},
                {header: "Name", key: "name", type : 'string',isVisible : true},
                {header: "Dev Name", key: "devName", type : 'string',isVisible : true}
            ];
             response.data.columns = columns;
             responseObject = Util.response(response.code, response.data);
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'ChannelController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 
     async findOneChannel(req, res) {
         let responseObject;
         try {
             let response = await channelServices.findOneChannel(req.query);
             responseObject = Util.response(response.code,response.data);
 
         } catch (error) {
             responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
             logger.error({
                err: error,
                methodName: 'ChannelController',
                fileName: path.basename(__filename)
            });
         }
         res.json(responseObject);
     }
 }

module.exports = new ChannelController();