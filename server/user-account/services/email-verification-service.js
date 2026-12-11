"use strict";
//const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
//const moment = require("moment");
const {
  getRequestEmailVerificationPages,
  updateRequestEmailVerificationPages,
  addRequestEmailVerificationPages,
} = require("../dao-manager/raw-queries-dao");
const cpUserDao = require("../dao-manager/user-dao");
const cpUserProfileDao = require("../dao-manager/user-profile-dao");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const userProfileDao = require("../dao-manager/user-profile-dao");


//----------------------Service to add,update and verify email for the user-------------------//
const verifyEmailService = async (userid,adminName) => {
  let responseObject = Util.responseFormat();
  try {
    //---------to check the user details from cp_user using userid from params
    let user = await cpUserDao.findOne({
      userId: userid,
    });
    if (!user) {
      return (responseObject = Util.responseFormat(
        responseCode.USER_NOT_FOUND,
        {},
        responseMessage[responseCode.USER_NOT_FOUND]
      ));
    }
 
     if(!user.email)
    {
      return (responseObject = Util.responseFormat(
        responseCode.EMAIL_EMPTY,
        {},
        responseMessage[responseCode.EMAIL_EMPTY]
      ));
    }
    // Check user profile exist for the userid from params in the cp_user_profile table
    let userProfile = await userProfileDao.findOne({ userId: userid });
    if (!userProfile) {
      return (responseObject = Util.responseFormat(
        responseCode.DATA_NOT_FOUND,
        {},
        responseMessage[responseCode.DATA_NOT_FOUND]
      ));
    }

    if (userProfile.isEmailVerified==1) {
      return (responseObject = Util.responseFormat(
        responseCode.EMAIL_ALREADY_VERIFIED,
        {},
        responseMessage[responseCode.EMAIL_ALREADY_VERIFIED]
      ));
    }


    // update and set email and verified status for user in cp_user_profile with the entered userid from params
    const userProfileUpdate = await cpUserProfileDao.update(
      {
        userId: userid,
      },
      {
        isEmailVerified: 1,
      }
    );

    // update  email for user in cp_user_profile with the entered userid from params
    // const userUpdate = await cpUserDao.update(
    //   {
    //     userId: userid,
    //   },
    //   {
    //     email: Email,
    //   }
    // );
     
    //-----------check whether data is available for the user in cp_emai_verification_pages for the netered userid----------//
    const checkUserinVerification = await getRequestEmailVerificationPages(
      userid
    );
    let userVerificationUpdate
    if (checkUserinVerification) {
      //------------to update the existing mataching row in the table------------------//
       userVerificationUpdate = await updateRequestEmailVerificationPages(
        userid,
        JSON.stringify(user.email),
        1,
        JSON.stringify(`approved by ${adminName}`)
        
      );
    } else {
      //-------------to add a row in the table if not present ----------------------//
       userVerificationUpdate = await addRequestEmailVerificationPages(
        userid,
        JSON.stringify(user.email),
        1,
        JSON.stringify(`approved by ${adminName}`),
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
      methodName: "emailVerificationService",
      fileName: path.basename(__filename),
    });
    responseObject.code = 400;
    responseObject.message = error.message;
  }
  return responseObject;
};

module.exports = verifyEmailService;
