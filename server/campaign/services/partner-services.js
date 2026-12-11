'use strict';

const {
    partnerMasterMongoDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const utils = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');

class PartnerServices {
    async addPartner(requestObject)  {
        let responseObject = {};
        try {
            let dataToAdd = {
                name: requestObject.name,
                channelArr: requestObject.channelArr,
                type: requestObject.type,
                status: requestObject.status,
                createdBy: requestObject.createdBy || 0,
                updatedBy: requestObject.updatedBy || 0,
            };
            await partnerMasterMongoDao.insert(dataToAdd);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};

        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'PartnerServices',
                fileName: path.basename(__filename)
            });
        }

        return responseObject;

    }

    async findAllPartner(requestObject)  {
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

            if (requestObject && requestObject.type){
                query.type= requestObject.type;
            }
    
            if (requestObject && requestObject.status){
                query.status= requestObject.status;
            }
    
            let projection={}
    
            let options={
                lean:true
            };

            responseObject.data.partnerData = await partnerMasterMongoDao.find(query,projection,options);
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'PartnerServices',
                fileName: path.basename(__filename)
            });
        }
        return responseObject;
    }

    async findOnePartner(requestObject) {

        let responseObject = {};
        try {
            let query={};
            if (requestObject && requestObject.name){
                query.name= requestObject.name;
            }

            if (requestObject && requestObject._id){
                query._id= requestObject._id
            }

            if (requestObject && requestObject.type){
                query.type= requestObject.type
            }
    
            if (requestObject && requestObject.status){
                query.status= requestObject.status
            }
    
            let projection={};
    
            let options={
                lean:true
            };
            let partnerData = await partnerMasterMongoDao.findOne(query,projection,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = partnerData != null ? partnerData : {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'PartnerServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }

    async updatePartner(requestObject) {

        let responseObject = {};
        try {
            let query={
                _id: requestObject._id
            };
            let dataToUpdate = {};
    
            if (requestObject && requestObject.name){
                dataToUpdate.name= requestObject.name;
            }

            if (requestObject && requestObject.channelArr){
                dataToUpdate.channelArr= requestObject.channelArr;
            }

            if (requestObject && requestObject.type){
                dataToUpdate.type= requestObject.type;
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
            await partnerMasterMongoDao.update(query,dataToUpdate,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'PartnerServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }
}


module.exports = new PartnerServices();
