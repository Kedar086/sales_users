'use strict';

const {
    channelMasterMongoDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const utils = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');

class ChannelServices {
    async addChannel(requestObject)  {
        let responseObject = {};
        try {
            let dataToAdd = {
                name: requestObject.name,
                devName: requestObject.devName,
                status: requestObject.status,
                createdBy: requestObject.createdBy || 0,
                updatedBy: requestObject.updatedBy || 0,
            };
            await channelMasterMongoDao.insert(dataToAdd);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};

        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'ChannelServices',
                fileName: path.basename(__filename)
            });
        }

        return responseObject;

    }

    async findAllChannel(requestObject)  {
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
            responseObject.data.channelData = await channelMasterMongoDao.find(query,projection,options);
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'ChannelServices',
                fileName: path.basename(__filename)
            });
        }
        return responseObject;
    }

    async findOneChannel(requestObject) {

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
            let channelData=await channelMasterMongoDao.findOne(query,projection,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = channelData != null ? channelData : {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'ChannelServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }

    async updateChannel(requestObject) {

        let responseObject = {};
        try {
            let query={
                _id: requestObject._id
            };
            let dataToUpdate = {};
    
            if (requestObject && requestObject.name){
                dataToUpdate.name= requestObject.name
            }
            if (requestObject && requestObject.devName){
                dataToUpdate.devName= requestObject.devName
            }
    
            if (requestObject && requestObject.status){
                dataToUpdate.status= requestObject.status
            }

            if (requestObject && requestObject.updatedBy){
                dataToUpdate.updatedBy= requestObject.updatedBy;
            }
    
            let options={
                lean:true
            };
            await channelMasterMongoDao.update(query,dataToUpdate,options);
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};
    
        } catch (error) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
            logger.error({
                err: error,
                methodName: 'ChannelServices',
                fileName: path.basename(__filename)
            });
        }
    
        return responseObject;
    
    }
}


module.exports = new ChannelServices();
