'use strict';
const {userProfileDao} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const logger = require("../../utils/logger").logger;
const responseMessage = require('../../utils/response-message');


const swapMobile = async(requestObj) =>{
    let responseObject=Util.responseFormat();
    try {
        let userId= requestObj.userId;
        let query = {
            userId: parseInt(userId),
        };
        let userDetails = await userProfileDao.findOne(query);

        let { mobile, alternateNumber , isMobileVerified, isAltMobileVerified } = userDetails;
        if(!mobile || mobile==''){
            responseObject = Util.response(responseCode.PRIMARY_NUMBER_BLANK,{},responseMessage[responseCode.PRIMARY_NUMBER_BLANK]);
            return responseObject;
        }
        if(!alternateNumber || alternateNumber==''){
            responseObject = Util.response(responseCode.ALTERNATE_NUMBER_BLANK,{},responseMessage[responseCode.ALTERNATE_NUMBER_BLANK]);
            return responseObject;
        }

        // if(!isMobileVerified && !isAltMobileVerified){
        //     responseObject = Util.response(responseCode.PRIMARY_AND_ALTERNATE_NUMBER_NOT_VERIFIED,{},responseMessage[responseCode.PRIMARY_AND_ALTERNATE_NUMBER_NOT_VERIFIED]);
        //     return responseObject;
        // }
        // if(!isMobileVerified){
        //     responseObject = Util.response(responseCode.PRIMARY_NUMBER_NOT_VERIFIED,{},responseMessage[responseCode.PRIMARY_NUMBER_NOT_VERIFIED]);
        //     return responseObject;
        // }
        // if(!isAltMobileVerified){
        //     responseObject = Util.response(responseCode.ALTERNATE_NUMBER_NOT_VERIFIED,{},responseMessage[responseCode.ALTERNATE_NUMBER_NOT_VERIFIED]);
        //     return responseObject;
        // }

        [isMobileVerified,isAltMobileVerified] = [isAltMobileVerified,isMobileVerified];
        [mobile, alternateNumber] = [alternateNumber, mobile];
        
        await userProfileDao.update(query, {mobile, alternateNumber,isMobileVerified,isAltMobileVerified});
        responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.NUMBER_SWAPPED]);
    } catch (error) {
        throw error;
    }
    return responseObject;

}

module.exports = swapMobile;
