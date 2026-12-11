"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const { rawQueriesDao } = require("../dao-manager");
const { raw } = require("mysql");

const userEmailChange = async ({ userId, email }) => {
  let response = Util.responseFormat();
  try {
    // Checking required fields
    if (!userId || !email) {
      throw new Error("Please send all the required fields");
    }

    // Fetching user details
    // const userQuery = `select * from cp_user where ${
    //   isNaN(Number(userId)) ? "user_name" : "user_id"
    // } = "${userId}"`;
    // const [[user]] = await cardPlayPool.query(userQuery);

    const user = await rawQueriesDao.getUserInfo(userId)
    if (!user) throw new Error("User not found");

    // Fetching user details
    // const emailUserQuery = `select * from cp_user where email = "${email}"`;
    // const [[emailUser]] = await cardPlayPool.query(emailUserQuery);
    const emailUser = await rawQueriesDao.getUserInfoByEmail(email)
    if (emailUser.length > 0)
      throw new Error("Email already exists, please use a different one.");

    // Check request is already pending
    // const pendingQuery = `select * from cp_user_mobile_change where user_id = ${user.user_id} and status = 0 and email != ''`;
    // const [[pending]] = await cardPlayPool.query(pendingQuery);
    const pending = await rawQueriesDao.checkEmailChangeRequest(user.user_id)
    if (pending.length > 0)
      throw new Error(
        "This email update request is already in pending status."
      );

    // Adding mobile change request
    // let requestInsertQuery =
    //   "INSERT INTO `cp_user_mobile_change`(`user_id`, `email`, `added_on`) VALUES (?,?,?)";
    // await cardPlayPool.query(requestInsertQuery, {
    //   replacements: [user.user_id, email, moment().format()],
    // });

    await rawQueriesDao.addEmailChangeRequest(user.user_id, email)
    response.message =
      "email update approval request has been sent successfully. ";
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userEmailChange",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userEmailChange;
