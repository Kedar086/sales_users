"use strict";
const { blockRedeemServices } = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const blockUnblockUserRedeem = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await blockRedeemServices.blockUnblockUserRedeem(
      req.body
    );
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "blockUnblockUserRedeem",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = blockUnblockUserRedeem;
