"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const { rawQueriesDao } = require("../dao-manager");

const userMobileChange = async ({ userId, mobile, numberType }) => {
  let response = Util.responseFormat();
  try {
    // Checking required fields
    if (!userId || !mobile || !numberType) {
      throw new Error("Please send all the required fields");
    }
    // Validating mobile number
    if (isNaN(Number(mobile)))
      throw new Error("Please send valid mobile number.");

    // Fetching user details
    // const userQuery = `select * from cp_user where ${
    //   isNaN(Number(userId)) ? "user_name" : "user_id"
    // } = "${userId}"`;
    // const [[user]] = await cardPlayPool.query(userQuery);

    const user = await rawQueriesDao.getUserInfo(userId)
    if (!user) throw new Error("User not found");

    // Ftching user profile details
    // const userProfileQuery = `select * from cp_user_profile where user_id = ${user.user_id}`;
    // const [[userProfile]] = await cardPlayPool.query(userProfileQuery);
    const userProfile = await rawQueriesDao.getUserProfile(userId)
    if (!userProfile) throw new Error("user profile not found");

    // Check whether the mobile exist with primary, alternate number or not
    if (Number(mobile) === Number(userProfile.mobile))
      throw new Error(
        "Mobile number already attached as user's primary number."
      );
    if (Number(mobile) === Number(userProfile.alternate_number))
      throw new Error(
        "Mobile number already attached as user's alternate number."
      );

    // Check for unique mobile number
    // const mobileExistQuery = `select * from cp_user_profile where mobile = ${mobile} or alternate_number = ${mobile}`;
    // const [[mobileExist]] = await cardPlayPool.query(mobileExistQuery);


    // check mobile already exist in request
    const mobileList = await rawQueriesDao.getUserListMobile(0,mobile)
    console.log(mobileList)
    if (mobileList.length > 0)
      throw new Error(
        "This mobile number update request is already in pending status."
      );

    const mobileExist = await rawQueriesDao.isUniqueMobileNoUserprofile(mobile,userId)
    if (mobileExist)
      throw new Error(
        "Mobile number already attached with other user's primary/alternate number."
      );

      
    // Check for unique in last 30 days
    // const last30Query = `select * from cp_used_mobiles where mobile_no = "${mobile}"`;
    // const [[last30]] = await cardPlayPool.query(last30Query);

    const last30  = await rawQueriesDao.isUsedMobileIn30Days(mobile, userId)
    if (last30)
      throw new Error(
        "Mobile number exists in last 30 day used mobile record."
      );

    // Check request is already pending
    // const pendingQuery = `select * from cp_user_mobile_change where user_id = ${user.user_id} and status = 0`;
    // const [[pending]] = await cardPlayPool.query(pendingQuery);
    const pending = rawQueriesDao.checkMobileChangeRequest(userId)
    if (pending.length > 0)
      throw new Error(
        "This mobile number update request is already in pending status."
      );

    // Adding mobile change request
    // let requestInsertQuery =
    //   "INSERT INTO `cp_user_mobile_change`(`user_id`, `mobile`, `number_type`, `email`, `status`, `added_on`, `modified_on`) VALUES (?,?,?,?,?,?,?)";
    // await cardPlayPool.query(requestInsertQuery, {
    //   replacements: [
    //     user.user_id,
    //     mobile,
    //     numberType,
    //     "",
    //     0,
    //     moment().format(),
    //     moment().format(),
    //   ],
    // });

    await rawQueriesDao.addMobileChangeRequest(user,mobile,numberType)
    response.message =
      "primary/ alternate mobile number update approval request has been sent successfully. ";
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userMobileChange",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userMobileChange;
