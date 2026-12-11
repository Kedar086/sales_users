"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const {
    getRequestMobileVerificationPages,updateRequestMobileVerificationPages,addRequestMobileVerificationPages
  
  
} = require("../dao-manager/raw-queries-dao");
const cpUserDao = require("../dao-manager/user-dao");
const cpUserProfileDao = require("../dao-manager/user-profile-dao");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const userProfileDao = require("../dao-manager/user-profile-dao");


const verifyMobileService = async (userid, adminName) => {
  let responseObject = Util.responseFormat();
  try {
    //---------to check the user details from cp_user using userid from params
    // let user = await cpUserDao.findOne({
    //   userId: userid,
    // });
    // if (!user) {
    //   return (responseObject = Util.responseFormat(
    //     responseCode.USER_NOT_FOUND,
    //     {},
    //     responseMessage[responseCode.USER_NOT_FOUND]
    //   ));
    // }

    // Check user profile exist for the userid from params in the cp_user_profile table
    let userProfile = await userProfileDao.findOne({ userId: userid });
    if (!userProfile) {
      return (responseObject = Util.responseFormat(
        responseCode.DATA_NOT_FOUND,
        {},
        responseMessage[responseCode.DATA_NOT_FOUND]
      ));
    }
   // console.log("userProfile",userProfile);
    if(!userProfile.mobile)
    {
      return (responseObject = Util.responseFormat(
        responseCode.MOBILE_DOES_NOT_EXIST_FOR_USER,
        {},
        responseMessage[responseCode.MOBILE_DOES_NOT_EXIST_FOR_USER]
      ));
    }
    if(userProfile.mobile.length !=10 || userProfile.mobile== '0000000000')
    {
      return (responseObject = Util.responseFormat(
        responseCode.INCORRECT_MOBILE_NUMBER,
        {},
        responseMessage[responseCode.INCORRECT_MOBILE_NUMBER]
      ));
    }
    if(userProfile.isMobileVerified==1)
    {
      return (responseObject = Util.responseFormat(
        responseCode.MOBILE_ALREADY_VERIFIED,
        {},
        responseMessage[responseCode.MOBILE_ALREADY_VERIFIED]
      ));
    }
   
    
    
    
    
    // update and set mobile number for user with the entered userid from params 
    const userUpdate = await cpUserProfileDao.update(
      {
        userId: userid,
      },
      {
        isMobileVerified: 1,
      }
    );

    const checkUserinVerification = await getRequestMobileVerificationPages(userid);
    let userVerificationUpdate;
    if (checkUserinVerification) {
       userVerificationUpdate = await updateRequestMobileVerificationPages(
        userid,
        userProfile.mobile,
        1,
        JSON.stringify(`approved by ${adminName}`)
      );
      
    } else {
       userVerificationUpdate = await addRequestMobileVerificationPages(
        userid,
        userProfile.mobile,
        1,
        JSON.stringify(`approved by ${adminName}`)
      );
    }
    logger.info("updated",userVerificationUpdate);

    responseObject = Util.responseFormat(
      responseCode.SUCCESS,
      {},
      responseMessage[responseCode.SUCCESS]
    );

  } catch (error) {
    logger.error({
      err: error,
      methodName: "interchangeMobile",
      fileName: path.basename(__filename),
    });
    responseObject.code = 400;
    responseObject.message = error.message;
  }
  return responseObject;
};

module.exports = verifyMobileService;
