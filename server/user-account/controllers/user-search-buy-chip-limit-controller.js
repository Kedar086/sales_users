"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const userSearchBuyChipLimit = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.userSearchBuyChipLimitService(req.query);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userSearchBuyChipLimit",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = userSearchBuyChipLimit;
