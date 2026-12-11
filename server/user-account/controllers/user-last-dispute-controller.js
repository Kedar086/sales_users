"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const getUserLastDispute = async (req, res) => {
  let responseObject = {};
  try {
    const param = req.query;
    console.log(param)
    const userLastDisputeData = await services.getUserLastDisputeService(param);
    responseObject = Util.response(
    userLastDisputeData.code,
    userLastDisputeData.data,
    userLastDisputeData.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "getUserLastDipute",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = getUserLastDispute;
