"use strict";
const { rawQueriesDao, userDao } = require("../dao-manager");
const utils = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");
const { Op } = require("sequelize");
const constants = require("../../utils/constants");
const getUserProfile = require("./get-user-profile-services");
const config = require("./../../../bin/config");
class AdminCrmUserDetail {
  async getcmrUserDetails(requestObj) {
    try {
      let responseObj = utils.responseFormat();
      let userData = null;
      userData = await rawQueriesDao.getUserData(requestObj);
        logger.info({
          userDetails: userData
        });
      
      if (Object.keys(userData).length <= 0) {
        responseObj.code = responseCode.USER_NOT_FOUND;
        responseObj.data = {};
        return responseObj;
      }

      const profieInfo = await getUserProfile.getUserData(userData.userId);

      let [userProfileData, loyaltyPoint, userSource] = await Promise.all([
        rawQueriesDao.getUserProfileInfo(userData.userId),
        rawQueriesDao.getUserLoyaltyPoint(userData.userId),
        rawQueriesDao.getUserSource(userData.userId),
      ]);
      userProfileData = userProfileData[0];
      let tlp = "",
        level = "",
        source = "";

      if (loyaltyPoint.length > 0) {
        tlp = loyaltyPoint[0].tlp;
        level = loyaltyPoint[0].level;
      }
      if (userSource.length > 0) {
        source = userSource[0]["name"];
      }

      let email = userProfileData.email;

      let maskedEmail = email.replace(
        /^(.)(.*)(.@.*)$/,
        (_, a, b, c) => a + b.replace(/./g, "*") + c
      );

      let maskMobileNumber = "NA";
      let maskalternateMobileNumber = "NA";
      if (userProfileData.mobile != null && userProfileData.mobile != "") {
        var mobileNumber = userProfileData.mobile.toString();

          var first2 = mobileNumber.substring(0, 2);
          var last3 = mobileNumber.substring(mobileNumber.length - 3);
          let mask = mobileNumber
            .substring(2, mobileNumber.length - 3)
            .replace(/\d/g, "*");
          maskMobileNumber = first2 + mask + last3;
        
      }
      if (
        userProfileData.alternateNumber != null &&
        userProfileData.alternateNumber != ""
      ) {
        let alternateMobile = userProfileData.alternateNumber.toString();
        
          var alternateMobilefirst2 = alternateMobile.substring(0, 2);
          var alternateMobilelast3 = alternateMobile.substring(
            alternateMobile.length - 3
          );
          let alternateMobilemask = mobileNumber
            .substring(2, alternateMobile.length - 3)
            .replace(/\d/g, "*");
          maskalternateMobileNumber =
            alternateMobilefirst2 + alternateMobilemask + alternateMobilelast3;
        
      }

      let respData = {
        userId: userData.userId,
        userName: userData.userName,
        status:userData.status,
        email: maskedEmail,
        registerDate: userProfileData.registrationDate,
        fullName: profieInfo.name,
        dateOfBirth: profieInfo.dob,
        gender: profieInfo.gender,
        address: profieInfo.address,
        isEmailVerified: userProfileData.isEmailVerified,
        isMobileVerified: userProfileData.isMobileVerified,
        isPrimaryCall: userProfileData.isMobileVerified == 1 ? true : false,
        isAltMobileVerified: userProfileData.isAltMobileVerified,
        isAlternateCall: userProfileData.isAltMobileVerified == 1? true: false,
        primaryWrongNumber: userProfileData.primaryWrongNumber,
        mobile: maskMobileNumber || "",
        alternateNumber: maskalternateMobileNumber || "",
        level: level,
        source: source || "",
        dnc:userProfileData.dnc||""
      };
      responseObj.code = responseCode.SUCCESS;
      responseObj.data = respData;
      return responseObj;
    } catch (error) {
      throw error;
    }
  }

  async getCrmCronDetail(requestObj) {
    try {
      // Add user support for multiple userId
      let responseObj = utils.responseFormat();
      let respData = null;

      if('userId' in  requestObj){
        respData = await this.userProfileDetailsForCronReq(requestObj);
      }

      if('userIds' && requestObj){
        
        let { userIds = [] } = requestObj;

        logger.info({
          userIds,
          methodName: 'getCrmCronDetail',
          filename: path.basename(__filename)
        })
        
        if(userIds.length > 0){
          respData = await Promise.all(
            userIds.map(async userId => await this.userProfileDetailsForCronReq({ userId }))
          );
        }
      }
      
      responseObj.code = responseCode.SUCCESS;
      responseObj.data = respData;
      return responseObj;
    } catch (error) {
      throw error;
    }
  }

  async userProfileDetailsForCronReq(requestObj){
    try{  
      let userData = null;
      if ("userId" in requestObj) {
        let key = null,
          value = null;

        for (let [k, v] of Object.entries(requestObj)) {
          key = k;
          value = v;
        }

        userData = await rawQueriesDao.getUserId(key, value);
        logger.info({
          get_request_detail_for_crm_type: key,
          request_value: value,
        });
      }
      if (Object.keys(userData).length <= 0) {
        logger.info({
          requestObj,
          msg: '----- no user details found ----',
          methodName: 'userProfileDetailsForCronReq',
          filename: path.basename(__filename) 
        })
        return null;
      }

      let [userProfileData,lastPurchase] = await Promise.all([
        rawQueriesDao.getUserProfileInfo(userData.userId),
        rawQueriesDao.getLastPurcahseDate(userData.userId),
      ]);
      userProfileData = userProfileData[0];
      
      let lastPurchaseDate = "",
           lastPurchaseAmt = "";

      if (Object.keys(lastPurchase).length > 0) {
        lastPurchaseAmt = lastPurchase.amount;
        lastPurchaseDate = lastPurchase.lastPurchaseDate;
      }

      let isInternalUserFlag = 0;
      let internalUserData = await rawQueriesDao.isInternalUSer(
        userData.userName
      );
      if (internalUserData.length > 0) {
        isInternalUserFlag = 1;
      }

      let maskMobileNumber = "NA";
      let maskalternateMobileNumber = "NA";
      if (userProfileData.mobile != null && userProfileData.mobile != "") {
        var mobileNumber = userProfileData.mobile.toString();
        if ("type" in requestObj) {
          var first2 = mobileNumber.substring(0, 2);
          var last3 = mobileNumber.substring(mobileNumber.length - 3);
          let mask = mobileNumber
            .substring(2, mobileNumber.length - 3)
            .replace(/\d/g, "*");
          maskMobileNumber = first2 + mask + last3;
        } else {
          maskMobileNumber = mobileNumber;
        }
      }
      if (
        userProfileData.alternateNumber != null &&
        userProfileData.alternateNumber != ""
      ) {
        let alternateMobile = userProfileData.alternateNumber.toString();
        if ("type" in requestObj) {
          var alternateMobilefirst2 = alternateMobile.substring(0, 2);
          var alternateMobilelast3 = alternateMobile.substring(
            alternateMobile.length - 3
          );
          let alternateMobilemask = mobileNumber
            .substring(2, alternateMobile.length - 3)
            .replace(/\d/g, "*");
          maskalternateMobileNumber =
            alternateMobilefirst2 + alternateMobilemask + alternateMobilelast3;
        } else {
          maskalternateMobileNumber = alternateMobile;
        }
      }

      let respData = {
        userId: userData.userId,
        status: userData.status,
        primaryWrongNumber: userProfileData.primaryWrongNumber,
        mobile: maskMobileNumber || "",
        alternateNumber: maskalternateMobileNumber || "",
        dnc: userProfileData.dnc || "",
        lastPurchaseDate: lastPurchaseDate || "",
        lastPurchaseAmt: lastPurchaseAmt || "",
        isInternalUserFlag: isInternalUserFlag,
      };

      return respData;
    } catch(ex){
      throw ex;
    }
  }

  async getCrmMobileDetail(requestObj) {
    try {
      let responseObj = utils.responseFormat();
      let userData = null;
      if('mobile' in requestObj){
        userData = await rawQueriesDao.getUserData(requestObj);
      }
      logger.info(userData,"userData..");

      if (Object.keys(userData).length <= 0) {
        responseObj.code = responseCode.USER_NOT_FOUND;
        responseObj.data = {};
        return responseObj;
      }
      responseObj.code = responseCode.SUCCESS;
      responseObj.data.userId = userData.userId;
      return responseObj;
    } catch (error) {
      throw error;
    }
  }
}
module.exports = new AdminCrmUserDetail();
