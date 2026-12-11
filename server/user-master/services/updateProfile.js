'use strict';
const {
    userProfileDao
} = require('../dao-manager');

const responseCode = require('../../utils/response-code');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const util = require('../../utils/utils');
const config = require('../../../bin/config');
const visitorQueue = require('../../utils/visitor-queue-rabbit');
const constant = require('../../utils/constants');
const logger = require('../../utils/logger').logger;
const path = require('path');

const updateProfile = async (requestObject) => {
    
    const responseObject = util.responseFormat();
    try {
        
        const personalInfo = {};

        const userProfileInfo = userProfileDao.findOne({userId: requestObject.userId})
        

        let [userInfo] = await Promise.all([userProfileInfo])
         userInfo = userInfo || {}
           
        if (typeof requestObject.firstName != 'undefined' && requestObject.firstName != '') {
            if (typeof userInfo.firstName == 'undefined' || userInfo.firstName == '' || userInfo.firstName == null) {
                personalInfo.firstName = requestObject.firstName
            }
            
        }
        if (typeof requestObject.lastName != 'undefined' && requestObject.lastName != '') {
            if (typeof userInfo.lastName == 'undefined' || userInfo.lastName == '' || userInfo.lastName == null) {
                personalInfo.lastName = requestObject.lastName
            }
           
        }
        

        if (typeof requestObject.dateOfBirth != 'undefined' && requestObject.dateOfBirth != '') {
            if (typeof userInfo.dateOfBirth == 'undefined' || userInfo.dateOfBirth == '' || userInfo.dateOfBirth == null || userInfo.dateOfBirth.startsWith('0000')) {
                personalInfo.dateOfBirth = new Date(requestObject.dateOfBirth)
                personalInfo.dob = new Date(requestObject.dateOfBirth).getFullYear()

        
            }
        }

        const responseData = {
            profile: false,
            
        }
        
        if (config.marketingAutomation == 2) {
            visitorQueue.push(JSON.stringify({ user_id:requestObject.userId }));
        }


         
        if (Object.keys(personalInfo).length != 0) {
            personalInfo.linuxModifiedOn= new Date().getTime()/1000;
            await userProfileDao.update({userId: requestObject.userId}, personalInfo)
            responseData.profile = true
        }

        
        responseObject.code = responseCode.SUCCESS;
        responseObject.data = responseData;
        responseObject.message = 'Details saved successfully.';
        return responseObject
    } catch (error) {
        throw error.message
    }
}



module.exports = updateProfile
