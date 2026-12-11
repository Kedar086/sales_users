"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const verifyMobileController = async (req, res) => {
  let responseObject = {};
  try {
    let {userId,adminName}=req.body;
   
   const userAccount = await services.mobileVerificationService(userId,adminName);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "verifyMobileController",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = verifyMobileController;
