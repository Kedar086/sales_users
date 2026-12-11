"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');
const adminRemarkAdd = async (req, res) => {
  let responseObject = {};
  try {
    
    const userAccount = await services.adminRemarkAddService(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
    responseObject.status = userAccount.status;
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "adminRemarkAdd",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = adminRemarkAdd;
