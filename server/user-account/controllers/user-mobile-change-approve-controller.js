"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const userMobileChangeApprove = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.userMobileChangeApproveService(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
    responseObject.status = userAccount.status;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userMobileChangeApprove",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = userMobileChangeApprove;
