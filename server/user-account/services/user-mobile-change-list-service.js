"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { rawQueriesDao } = require("../dao-manager");

const columns = [
  {
    header: "User Id",
    key: "user_id",
    type: "string",
    isVisible: true,
  },
  {
    header: "User name",
    key: "user_name",
    type: "string",
    isVisible: true,
  },
  {
    header: "Existing primary mobile",
    key: "existing_primary_mobile",
    type: "string",
    isVisible: true,
  },
  {
    header: "Existing alternate mobile",
    key: "existing_alternate_mobile",
    type: "string",
    isVisible: true,
  },
  {
    header: "Update request for",
    key: "update_request_for",
    type: "string",
    isVisible: true,
  },
  {
    header: "New number",
    key: "new_number",
    type: "string",
    isVisible: true,
  },
  {
    header: "Action",
    type: "action",
    data: [
      {
        name: "Approve",
        url: "/user/approve-user-mobile-change",
      },
      {
        name: "Reject",
        url: "/user/approve-user-mobile-change",
      },
    ],
    isVisible: true,
  },
];

const userMobileChangeList = async () => {
  let response = Util.responseFormat();
  try {
    
    const list = await rawQueriesDao.changeMobileNumberApprovalList()

    // attaching data to the response
    response.data.columns = columns;
    response.data.list = list;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userMobileChangeList",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userMobileChangeList;
