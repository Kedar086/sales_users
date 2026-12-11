'use strict';

const {
    campaignMasterMongoDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

class CampaignServices {
    async addCampaign(requestObject)  {
        let responseObject = {};
        try {
            await campaignMasterMongoDao.insert(requestObject);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};

        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignServices',
                fileName: path.basename(__filename)
            });
        }

        return responseObject;

    }

    async findCampaign(requestObject)  {
        let responseObject = {
            code: responseCode.SUCCESS,
            data: {},
            message: ''
        };
        try {
            let query={};
    
            if (requestObject && requestObject.name){
                query.name= requestObject.name;
            }

            if (requestObject && requestObject.devName){
                query.devName= requestObject.devName;
            }

            if (requestObject && requestObject._id){
                query._id= requestObject._id
            }
    
            if (requestObject && requestObject.status){
                query.status= requestObject.status
            }
    
            let projection={}
    
            let options={
                lean:true
            };
          
            responseObject.data.campaignData = await campaignMasterMongoDao.find(query,projection,options);;
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignServices',
                fileName: path.basename(__filename)
            });
        }
        return responseObject;
    }

    async findOneCampaign(requestObject) {

        let responseObject = {};
        try {
            let query={};
            if (requestObject && requestObject.name){
                query.name= requestObject.name;
            }

            if (requestObject && requestObject.devName){
                query.devName= requestObject.devName;
            }

            if (requestObject && requestObject._id){
                query._id= requestObject._id
            }
    
            if (requestObject && requestObject.status){
                query.status= requestObject.status
            }
    
            let projection={};
    
            let options={
                lean:true
            };
            let campaignData=await campaignMasterMongoDao.findOne(query,projection,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = campaignData != null ? campaignData : {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }

    async updateCampaign(requestObject) {

        let responseObject = {};
        try {
            let query={
                _id: requestObject._id
            };

            let options={
                lean:true
            };
            await campaignMasterMongoDao.update(query,requestObject,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }
}


module.exports = new CampaignServices();

