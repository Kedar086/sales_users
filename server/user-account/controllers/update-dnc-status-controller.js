"use strict";
const { DncAndSubscriptionServices } = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const updateDnsStatus = async (req, res) => {
  let responseObject = {};
  try {
    const response = await DncAndSubscriptionServices.updateDncStatus(req.body);
    responseObject = Util.response(
      response.code,
      response.data,
      response.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "updateDnsStatus",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = updateDnsStatus;
