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
    key: "old_username",
    type: "string",
    isVisible: true,
  },
  {
    header: "Request Username",
    key: "requested_username",
    type: "string",
    isVisible: true,
  },
  {
    header: "Requested By",
    key: "requested_by",
    type: "string",
    isVisible: true,
  },
  {
    header: "Requested Date",
    key: "requested_date",
    type: "string",
    isVisible: true,
  },
  {
    header: "Reason",
    key: "reason",
    type: "string",
    isVisible: true,
  },
  {
    header: "Action",
    type: "action",
    data: [
      {
        name: "Approve",
        url: "/user/approve-user-name-change",
      },
      {
        name: "Reject",
        url: "/user/approve-user-name-change",
      },
    ],
    isVisible: true,
  },
];

const userNameChangeList = async ({ fromDate, toDate }) => {
  let response = Util.responseFormat();
  try {
    // Required fields check and validation
    if (!fromDate || !toDate)
      throw new Error("Please send all the required fields");
    //fromDate = new Date(fromDate).getTime() / 1000;
    //toDate = new Date(toDate).getTime() / 1000;
    // if (isNaN(fromDate) || isNaN(toDate))
    //   throw new Error("Please send valid dates");

    
    

    // Fetching list of name change requests based on input
    const list = await rawQueriesDao.changeUserNameApprovalList(fromDate, toDate)
    console.log(list)
    if (list.length === 0) response.message = "No data found";

    // attaching data to the response
    response.data.columns = columns;
    response.data.list = list;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userNameChangeList",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userNameChangeList;
