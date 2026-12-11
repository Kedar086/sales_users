"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');

const approveMultipleBlockUser = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.bulkApproveBlockUser(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "approveMultipleBlockUser",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = approveMultipleBlockUser;
