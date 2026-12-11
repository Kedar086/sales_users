"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const config = require("../../../bin/config");
const axios = require("axios");
const constants = require("../../utils/constants");
const { rawQueriesDao } = require("../dao-manager");

const userNameChangeApprove = async ({
  userId,
  action,
  requestId,
  cancellationReason,
  adminId,
  adminName,
}) => {
  let response = Util.responseFormat();
  try {
    // Required fields
    if (!userId || !action || !requestId) {
      throw new Error("Please send all the required fields");
    }

    // Fetching user details
    const user = await rawQueriesDao.getUserInfo(userId)
    if (!user) throw new Error("User not found");

    // Ftching user profile details
    const userProfile = await rawQueriesDao.getUserProfile(userId)
    if (!userProfile) throw new Error("user profile not found");

    // cancellationReason is must if the action is reject
    if (action === "reject") {
      if (!cancellationReason)
        throw new Error("Please send the cancellation reason");
    }

    // Fetching name change request details
    const reqHistory = await rawQueriesDao.getUserNameChangeRequestDetails(requestId)
    if (!reqHistory)
      throw new Error("No user name change request found for the user");

    if (reqHistory.status === 1)
      throw new Error("The name change request is approved already");

    if (reqHistory.status === 2)
      throw new Error("The name change request is rejected already");

    // old and new username should not be empty
    if (!reqHistory.requested_username)
      throw new Error(
        "New user name value should not be empty"
      );

    if (action === "approve") {
      // If approved
      // update username

      await rawQueriesDao.updateApprovedUserName(reqHistory)

      // update username history with approved status
      let updateRes = await rawQueriesDao.updateApprovedUserNameHistory(reqHistory.user_id,adminId,1,requestId)
      if (updateRes.affectedRows) {
        // update UsernameChangeCount in cp_user_profile table
        await rawQueriesDao.updateUsernameChangeCount(userId);
      }
      // insert user profile remarks with approved status
      var remarksInfo = {
        'user_id' : reqHistory.user_id,
        'remarks' : cancellationReason,
        'reason' : 'username change request approved',
        'author' : adminName,
        'desired_status' : 'new_username',
        'added_on' :  moment().format('YYYY-MM-DD hh:mm:ss'),
        'linux_modified_on' : parseInt(Date.now() / 1000),       
      }


      await rawQueriesDao.updaetUserProfileRemarks(remarksInfo)

      // Send email
      let emailData = {
        email: user.email,
        devName: constants.changeUserNameTemplate,
        templateData: {
          OLDUSERNAME: reqHistory.old_username,
          NEWUSERNAME: reqHistory.requested_username,
        }
      }
      await Util.post(constants.SEND_EMAIL,emailData)

      // Send sms

      let smsData = {
        userId: user.user_id,
        mobile: userProfile.mobile,
        devName: constants.changeUserNameTemplate,
        templateData: {
          OLDUSERNAME: reqHistory.old_username,
          NEWUSERNAME: reqHistory.requested_username,
        }
      }

      await Util.post(constants.SEND_SMS,smsData)
      // setting approval response
      response.status = true;
      response.message = "Request approved successfully";
    } else if (action === "reject") {
      // If rejected
      // update username history with rejected status

      await rawQueriesDao.updateApprovedUserNameHistory(reqHistory.user_id,adminId,2,requestId)

      // insert remarks with cancelled status
      var remarksInfo = {
        'user_id' : reqHistory.user_id,
        'remarks' : cancellationReason,
        'reason' : 'username change request rejected',
        'author' : adminName,
        'desired_status' : 'old_username',
        'added_on' :  moment().format('YYYY-MM-DD hh:mm:ss'),
        'linux_modified_on' : parseInt(Date.now() / 1000),       
      }

      await rawQueriesDao.updaetUserProfileRemarks(remarksInfo)

      // setting rejection response
      response.status = true;
      response.message = "Request rejected successfully";
    } else {
      throw new Error("Please send valid action");
    }
  } catch (error) {
    console.log(error)
    logger.error({
      err: error,
      methodName: "userNameChangeApprove",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
    response.status = false;
  }
  return response;
};

module.exports = userNameChangeApprove;
