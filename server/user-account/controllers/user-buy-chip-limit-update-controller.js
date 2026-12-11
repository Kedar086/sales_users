"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const userBuyChipLimitUpdate = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.userBuyChipLimitUpdateService(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userBuyChipLimitUpdate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = userBuyChipLimitUpdate;
