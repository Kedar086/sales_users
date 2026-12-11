"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');
const adminRemarkDelete = async (req, res) => {
  let responseObject = {};
  try {
    
    var { id } = req.query 
    var { adminId } = req.body 
    const userAccount = await services.adminRemarkDeleteService(id ,adminId);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "adminRemarkDelete",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = adminRemarkDelete;
