"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const config = require("../../../bin/config");
const { rawQueriesDao } = require("../dao-manager");

const userEmailChangeApprove = async ({ userId, requestId, status }) => {
  let response = Util.responseFormat();
  try {
    // Required fields
    if (!userId || !requestId || !status) {
      throw new Error("Please send all the required fields");
    }

    // Check if req for UserId exist
    // const userIdExistsQuery = `select * from cp_user_mobile_change where user_id = "${userId}" and status = 0 and email != ''`;
    // const [[userIdExists]] = await cardPlayPool.query(userIdExistsQuery);
    const userIdExists = await rawQueriesDao.reqCheckByIdEmailChange(userId)
    if (!userIdExists)
      throw new Error("No email change request has been found for the userId.");

    // Check if req for requestId exist
    // const requestIdExistsQuery = `select * from cp_user_mobile_change where id = "${requestId}" and status = 0 and email != ''`;
    // const [[requestIdExists]] = await cardPlayPool.query(requestIdExistsQuery);
    const requestIdExists = await rawQueriesDao.reqCheckByReqIdEmailChange(requestId)
    if (!requestIdExists)
      throw new Error(
        "No email change request has been found for the requestId."
      );

    switch (Number(status)) {
      case 1:
        // const approvalUpdateQuery = `update cp_user_mobile_change set status = 1 where user_id = "${userId}" and status = 0 and email != ''`;
        // await cardPlayPool.query(approvalUpdateQuery);
        await rawQueriesDao.updateEmailApproveRequestStatus(userId ,1)

        // const userUpdateQuery = `update cp_user set email = "${userIdExists.email}" , is_modify = '1' where user_id = "${userId}"`;
        // await cardPlayPool.query(userUpdateQuery);
        await rawQueriesDao.updateUserEmailById(userIdExists.email, userId)

        response.message = "Email change request has been approved.";
        break;
      case 2:
        // const rejectionUpdateQuery = `update cp_user_mobile_change set status = 2 where user_id = "${userId}" and status = 0 and email != ''`;
        // await cardPlayPool.query(rejectionUpdateQuery);
        await rawQueriesDao.updateEmailApproveRequestStatus(userId ,2)

        response.message = "Email change request has been rejected.";
        break;
      default:
        throw new Error("send valid status.");
    }
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userEmailChangeApprove",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
    response.status = false;
  }
  return response;
};

module.exports = userEmailChangeApprove;
