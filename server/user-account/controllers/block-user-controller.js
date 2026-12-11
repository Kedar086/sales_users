"use strict";
const services = require("../services/block-user-service");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');

const blockUser = async (req, res) => {
  let responseObject = {};
  try {
    let params = req.body;
    let files = req.files;
    const userAccount = await services.blockUser(params,files);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "blockUser",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = blockUser;
