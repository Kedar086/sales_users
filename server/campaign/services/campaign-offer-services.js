'use strict';

const {
    campaignOfferMongoDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const utils = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');
const moment = require('moment');

class CampaignOfferServices {
    async addCampaignOffer(requestObject)  {
        let responseObject = {};
        try {
            let dataToAdd = {
                name: requestObject.name,
                campaignId : requestObject.campaignId,
                spend: requestObject.spend || 0,
                visits: requestObject.visits || 0,
                signup: requestObject.signup || 0,
                remarks :requestObject.remarks || '',
                impression : requestObject.impression || 0,
                click : requestObject.click || 0,
                installs : requestObject.installs || 0,
                signupCode :requestObject.signupCode || '',
                status: requestObject.status,
                createdBy: requestObject.createdBy || 0,
                updatedBy: requestObject.updatedBy || 0,
            };

            if (requestObject && requestObject.startDate){
                dataToAdd.startDate = moment.unix(requestObject.startDate);
            }

            if (requestObject && requestObject.endDate){
                dataToAdd.endDate = moment.unix(requestObject.endDate);
            }

            await campaignOfferMongoDao.insert(dataToAdd);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};

        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignOfferServices',
                fileName: path.basename(__filename)
            });
        }

        return responseObject;

    }

    async findAllCampaignOffer(requestObject)  {
        let responseObject = {
            code: responseCode.SUCCESS,
            data: {},
            message: ''
        }
        try {
            let query={};
    
            if (requestObject && requestObject.name){
                query.name= requestObject.name;
            }

            if (requestObject && requestObject._id){
                query._id= requestObject._id;
            }

            if (requestObject && requestObject.status){
                query.status= requestObject.status;
            }
    
            let projection={}
    
            let options={
                lean:true
            };
            responseObject.data.campaignOfferData = await campaignOfferMongoDao.find(query,projection,options);;
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignOfferServices',
                fileName: path.basename(__filename)
            });
        }
        return responseObject;
    }

    async findOneCampaignOffer(requestObject) {

        let responseObject = {};
        try {
            let query={};
            if (requestObject && requestObject.name){
                query.name= requestObject.name;
            }

            if (requestObject && requestObject._id){
                query._id= requestObject._id;
            }

            if (requestObject && requestObject.status){
                query.status= requestObject.status;
            }
    
            let projection={};
    
            let options={
                lean:true
            };
            let campaignOfferData = await campaignOfferMongoDao.findOne(query,projection,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = campaignOfferData != null ? campaignOfferData : {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignOfferServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }

    async updateCampaignOffer(requestObject) {

        let responseObject = {};
        try {
            let query={
                _id: requestObject._id
            };
            let dataToUpdate = {};
    
            if (requestObject && requestObject.name){
                dataToUpdate.name= requestObject.name;
            }

            if (requestObject && requestObject.campaignId){
                dataToUpdate.campaignId= requestObject.campaignId;
            }

            if (requestObject && requestObject.spend){
                dataToUpdate.spend= requestObject.spend;
            }

            if (requestObject && requestObject.visits){
                dataToUpdate.visits= requestObject.visits;
            }

            if (requestObject && requestObject.signup){
                dataToUpdate.signup= requestObject.signup;
            }

            if (requestObject && requestObject.startDate){
                dataToUpdate.startDate = moment.unix(requestObject.startDate);
            }

            if (requestObject && requestObject.endDate){
                dataToUpdate.endDate = moment.unix(requestObject.endDate);
            }

            if (requestObject && requestObject.remarks){
                dataToUpdate.remarks= requestObject.remarks;
            }

            if (requestObject && requestObject.impression){
                dataToUpdate.impression= requestObject.impression;
            }

            if (requestObject && requestObject.click){
                dataToUpdate.click= requestObject.click;
            }

            if (requestObject && requestObject.installs){
                dataToUpdate.installs= requestObject.installs;
            }

            if (requestObject && requestObject.signupCode){
                dataToUpdate.signupCode = requestObject.signupCode;
            }

            if (requestObject && requestObject.status){
                dataToUpdate.status= requestObject.status;
            }

            if (requestObject && requestObject.updatedBy){
                dataToUpdate.updatedBy= requestObject.updatedBy;
            }
    
            let options={
                lean:true
            };
            await campaignOfferMongoDao.update(query,dataToUpdate,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'CampaignOfferServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }
}


module.exports = new CampaignOfferServices();
