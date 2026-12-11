"use strict";
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
// const { raw } = require("joi/lib/types/lazy");
const logger = require('../../utils/logger').logger;
const path = require('path');


const userMobileChangeApprove = async ({
    userId,
    action,
    requestId,
    adminId,
  }) => {
    let response = Util.responseFormat();
    try {
        // Required fields
        console.log(userId)
        console.log(action)
        console.log(requestId)
        if (!userId || !action || !requestId) {
            throw new Error("Please send all the required fields");
        }

        const mobile_app_info = await rawQueriesDao.getUserMobileForApprover(requestId)

        if(action == 1) {
        // Fetching user details
            const userProfile = await rawQueriesDao.getUserProfile(userId);
            if(mobile_app_info['mobile'] == userProfile['mobile']){
                response.message = "Mobile number already attached as user\'s primary number."
            }else if(mobile_app_info['mobile'] == userProfile['alternate_number']){
                response.message = "Mobile number already attached as user\'s alternate number."
            }else if(await rawQueriesDao.isUniqueMobileNoUserprofile(mobile_app_info['mobile'], userId)){
                response.message = "Mobile number already attached with other user\'s primary/Alternate number."
            }else if(await rawQueriesDao.isUsedMobileIn30Days(mobile_app_info['mobile'], userId)){
                response.message = "Mobile number exists in last 30 day used mobile record."
            }else{
                await rawQueriesDao.updateUserProfileInfo(mobile_app_info,userId)

                // update used mobile info db

                await rawQueriesDao.addUsedMobileInfo(mobile_app_info, userId)
                
                if(mobile_app_info['number_type'] == 1){
                    var retval = await rawQueriesDao.getRequestMobileVerification(userId)
                    if(!retval){
                        await rawQueriesDao.addRequestMobileVerification(mobile_app_info , userId)
                    }else{
                        await rawQueriesDao.updateRequestMobileVerification(mobile_app_info , userId)
                    }

                }


                await rawQueriesDao.updateUserMobileForApprover(action, userId,mobile_app_info['number_type'])
                response.message = 'Mobile number request has been approved successfully.'
                
            }
        }else{
            await rawQueriesDao.updateUserMobileForApprover(action, userId,mobile_app_info['number_type'])
            response.message = 'Mobile number request has been declined successfully.'
        }
      
        response.status = true;
      
    } catch (error) {
      logger.error({
        err: error,
        methodName: "userMobileChangeApprove",
        fileName: path.basename(__filename),
      });
      response.code = 400;
      response.message = error.message;
      response.status = false;
    }
    return response;
  };
  
  module.exports = userMobileChangeApprove;