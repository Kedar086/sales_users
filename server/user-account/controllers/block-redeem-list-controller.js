"use strict";
const { blockRedeemServices } = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');
const blockRedeemListController = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await blockRedeemServices.blockRedeemUsersList();
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    responseObject.code=responseCode.SOME_INTERNAL_ERROR
    logger.error({
      err: error,
      methodName: "blockRedeemList",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

const downloadBlockRedeemList = async (req, res) => {
  let responseObject = {};
  try {
    const {type}=req.query;
    const downloadData = await blockRedeemServices.downloadBlockedUserList(type);
    responseObject = Util.response(
      downloadData.code,
      downloadData.data,
      downloadData.message
    );
  } catch (error) {
    responseObject.code=responseCode.SOME_INTERNAL_ERROR
    logger.error({
      err: error,
      methodName: "blockRedeemList",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};


module.exports = {blockRedeemListController,downloadBlockRedeemList};
