"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const rawQueriesDao = require("../dao-manager/raw-queries-dao");
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");

const userSearchBuyChipLimit = async ({ userId }) => {
  let response = Util.responseFormat();
  try {
    if (!userId) {
      throw new Error("Please send userId");
    }   

    var retval = await rawQueriesDao.getUserBuyChipLimit(userId)

    if(retval != 0 ){
      response.data = retval
    }else{
      response.code = responseCode.No_Record_Found
      response.message = responseMessage[responseCode.No_Record_Found]
    }

    // attaching data to the response
   
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userSearchBuyChipLimit",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userSearchBuyChipLimit;
