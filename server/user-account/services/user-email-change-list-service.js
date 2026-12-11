"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { rawQueriesDao } = require("../dao-manager");

const columns = [
  {
    header: "Request Id",
    key: "id",
    type: "number",
    isVisible: true,
  },
  {
    header: "User name",
    key: "user_name",
    type: "string",
    isVisible: true,
  },
  {
    header: "Existing email",
    key: "existing_email",
    type: "string",
    isVisible: true,
  },
  {
    header: "New email",
    key: "new_email",
    type: "string",
    isVisible: true,
  },
  {
    header: "Action",
    type: "action",
    data: [
      {
        name: "Approve",
        url: "/user/approve-user-email-change",
      },
      {
        name: "Reject",
        url: "/user/approve-user-email-change",
      },
    ],
    isVisible: true,
  },
];

const userEmailChangeList = async () => {
  let response = Util.responseFormat();
  try {
    const list = await rawQueriesDao.changeEmailApprovalList()
    // attaching data to the response
    response.data.columns = columns;
    response.data.list = list;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userEmailChangeList",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userEmailChangeList;
