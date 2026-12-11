'use strict';
const {
    rawQueriesDao,documentTypeDao,
    userDocumentDao, userProfileDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const util = require('../../utils/utils');
const constant = require('../../utils/constants');
const config = require('../../../bin/config');


module.exports = class UserProfile{
    static  async getUserProfile(requestObject){
        let responseObject={}
        try {
            let profileData = {};
            let userId = requestObject.userId;
            const userInfoResponse = rawQueriesDao.getUserProfileInfo(userId);
            const requiredDocResponse = documentTypeDao.find({query:{status: 1}});

            const userDocResponse = await util.get(constant.DOC_INFO, {
                userId: parseInt(requestObject.userId)

            }) || {}

            const [userInfo, requiredDoc] = await Promise.all([userInfoResponse, requiredDocResponse]);
            if(userInfo && userInfo.length>0){                
                profileData.userInfo = this.intaliseWithBlank(userInfo[0]);
                profileData.docType = requiredDoc;
                profileData.submitedDoc = userDocResponse.data || {};
        
                responseObject.code = responseCode.SUCCESS;
                responseObject.data = profileData;    
            }else{
                responseObject.code = responseCode.USER_NOT_FOUND;
                responseObject.data = {}; 
            }
    
        } catch (error) {
            logger.error({
                error: error,
                methodName: 'getUserProfile',
                fileName: path.basename(__filename)
            });
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
        }
        return responseObject;
    }

    static intaliseWithBlank(data) {
        let responseObject={};
        try {            
          Object.keys(data).forEach(element => {
             if(!(element in data)  || data[element] == null || typeof data[element] == "undefined"){
                data[element]='';
             }
          });
          return data;
        } catch (error) {
            logger.error({
                error: error,
                methodName: 'intaliseWithBlank',
                fileName: path.basename(__filename)
            });
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
        }
    }

    static  async getUserProfileNew(requestObject){
        let responseObject={}
        try {
            let profileData = {};
            let userId = requestObject.userId;

            const userInfo =await rawQueriesDao.getUserProfileInfoNew(userId);
            // adding a new field to the userInfo object
            userInfo[0]['isUsernameEditable'] = await this.isUsernameEditable(userInfo[0]['registrationDate'], userId);

            const profieInfo = await this.getUserData(userId);

            if(!profieInfo.gender){
                profieInfo.gender = userInfo[0].gender;
            };
            delete userInfo[0].gender;
            
            logger.info({
                userInfo,
                profieInfo,
                methodName: 'getUserProfileNew',
                fileName: path.basename(__filename)
            });

            if(userInfo && userInfo.length>0){     
                let usrInfo =  userInfo[0];
                if(usrInfo.sourceName && usrInfo.sourceName == constant.NRI_SOURCE_NAME){
                    usrInfo.bypassKYC = true;
                }
                usrInfo = {...usrInfo,...profieInfo}   
                usrInfo.callFrom = '10:00';
                usrInfo.callTo = '22:00';     
                profileData.userInfo = this.intaliseWithBlank(usrInfo);        
                responseObject.code = responseCode.SUCCESS;
                responseObject.data = profileData;    
            }else{
                responseObject.code = responseCode.USER_NOT_FOUND;
                responseObject.data = {}; 
            }
    
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileNew',
                fileName: path.basename(__filename)
            });
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.data = {};
        }
        return responseObject;
    }

    static async getUserData(userId) {
        let resData = {
            name : '',
            dob : '',
            gender : '',
            address : '',
        } 
        try {            
            let headers = {
                "content-type": "application/json",
                "Accept": "application/json",
                "gateway-key" : config.GATEWAY_KEY,
                
            }
            const userKycResponse = util.get(constant.API_KYC_USER_INFO, {
                userId: parseInt(userId),
            forProfile:true},false,headers) 
            const userPanResponse = util.get(constant.API_KYC_USER_PAN_INFO, {
                userId: parseInt(userId)
            },false,headers) 
            const [kycInfo, panInfo] = await Promise.all([userKycResponse, userPanResponse]);
            logger.info({
                kycInfo,
                panInfo,
                methodName: 'getUserData',
                fileName: path.basename(__filename)
            });

            if (kycInfo && kycInfo.code == 200) {
                resData.gender = kycInfo.data.gender
                resData.address = kycInfo.data.address;
            }
            console.log("panInfo :: ",panInfo)
            if (panInfo && panInfo.code == 200) {
                resData.name = panInfo.data.panName;
                resData.dob = panInfo.data.dob;
            }

        } catch (error) {
            logger.error({
                error: error,
                stack: error.stack,
                methodName: 'getUserData',
                fileName: path.basename(__filename)
            });

        }
        return resData

    }

    static async getUserIdData(userIds) {
        let response = util.responseFormat();
        try {
            logger.info({userIds}, '-> parameters');
            let userInfo = await rawQueriesDao.getUserIdsInfo(userIds);
            logger.info({userInfo}, '-> userInfo');
            if (!userInfo.length) {
                response.code = responseCode.USER_NOT_FOUND;
                return response;
            }
            response.data.userIdsData = this.intaliseWithBlank(userInfo);
        } catch (error) {
            logger.error({
                error: error,
                stack: error.stack,
                methodName: 'getUserIdData',
                fileName: path.basename(__filename)
            });
            throw error;
        }
        return response;
    }

    static async isUsernameEditable(registrationDate, userId){   
        let today = new Date();
        let regDate = registrationDate;
        //calculating the date after 90 days of registration date
        regDate.setDate(regDate.getDate() + 90);

        let isUsernameEditable = false;

        //check if username change count is 0 till now
        let usernameChangeCount = await rawQueriesDao.getUsernameChangeCount(userId);

        // Checking if today's date is less than 90 days after registration
        // if yes, then setting the editable to be true
        if (regDate.getTime() > today.getTime() && usernameChangeCount == 0)
            isUsernameEditable = true;
        return isUsernameEditable;
    }
}