"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const rawQueriesDao = require("../dao-manager/raw-queries-dao");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");

const userBuyChipLimitUpdate = async ( data) => {
  let response = Util.responseFormat();
  try {
    // Required fields
    if (!data.userId) {
      throw new Error("userId is required");
    }
    if (data.noof_express_redeem <= 10) {
      if (data.card_limit >= 1000 && data.card_limit <= 200000) {
        await rawQueriesDao.updateUserBuyChipLimit(data)
        response.message = "Profile updated successfully";
      } else {
        response.message =
          "card limit atleast 1000 and below 200000 allowed only";
      }
    } else {
      response.message = "express redeem should be less than 10";
    }
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userBuyChipLimitUpdate",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = userBuyChipLimitUpdate;
