"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const responseCode = require("../../utils/response-code");
const userBlockApprove = require("./user-block-approve-service");

const approveMultipleBlockUser = async (reqobj) => {
  let response = Util.responseFormat();
  try {
    let userBlockList = reqobj;

    logger.info(userBlockList, "userBlockList...");
    for (const user of userBlockList.usersToBlock) {
      user.adminId = userBlockList.adminId;
      user.adminName = userBlockList.adminName;
      let result = await userBlockApprove(user);
      logger.info(result,"bulk user approve details....");
      
    }
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userBlockApprove",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
    response.status = false;
  }
  return response;
};

module.exports = approveMultipleBlockUser;
