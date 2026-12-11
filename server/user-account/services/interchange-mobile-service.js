"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
// const {
//   getRequestMobileVerification,
//   updateMobileVerification,
//   addRequestMobileVerification,
// } = require("../dao-manager/raw-queries-dao");
const cpUserDao = require("../dao-manager/user-dao");
const cpUserProfileDao = require("../dao-manager/user-profile-dao");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const userProfileDao = require("../dao-manager/user-profile-dao");

const interchangeMobile = async (userid, Mobile) => {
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

    //------to get the user profile details from cp_user_profile using mobile from params
    const mobUserProfile = await cpUserProfileDao.findOne({ mobile: Mobile });
    if (!mobUserProfile) {
      return (responseObject = Util.responseFormat(
        responseCode.MOBILE_NOT_EXISTS,
        {},
        responseMessage[responseCode.MOBILE_NOT_EXISTS]
      ));
    }

    // Check for same user
    if (userid === mobUserProfile.user_id) {
      return (responseObject = Util.responseFormat(
        responseCode.ACTION_IS_FORBIDDEN,
        {},
        responseMessage[responseCode.ACTION_IS_FORBIDDEN]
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

    // Check mobile status for mobUser
    // const mobUserVerification = await getRequestMobileVerification(
    //   mobUserProfile.user_id
    // );
   
    
    
    
    
    // update and set mobile number for user with the entered userid from params according to the data obtained in mobuser in cp_user_profile
    const userUpdate = await cpUserProfileDao.update(
      {
        userId: userid,
      },
      {
        mobile: mobUserProfile.mobile,
        isMobileVerified: mobUserProfile.isMobileVerified,
      }
    );
  
    //update and unset mobuser data in cp_user_profile after userUpdate 
    const mobUserUpdate = await cpUserProfileDao.update(
      {
        userId: mobUserProfile.user_id,
      },
      { mobile: 0, isMobileVerified: 0 }
    );
    logger.info("updated new user and old account with the mobile",userUpdate,mobUserUpdate);


    // const checkUserinVerification = await getRequestMobileVerification(userid);
    // if (checkUserinVerification) {
    //   const userVerificationUpdate = await updateMobileVerification(
    //     mobUserProfile.mobile,
    //     mobUserVerification.verified,
    //     userid
    //   );
    // } else {
    //   const userVerificationUpdate = await addRequestMobileVerification(
    //     userid,
    //     mobUserProfile,
    //     mobUserVerification.verified
    //   );
    // }

    // const mobUserVerificationUpdate = await updateMobileVerification(
    //   0,
    //   0,
    //   mobUserProfile.user_id
    // );

  

    responseObject = Util.responseFormat(
      responseCode.SUCCESS,
      {},
      responseMessage[responseCode.NUMBER_SWAPPED]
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

module.exports = interchangeMobile;
