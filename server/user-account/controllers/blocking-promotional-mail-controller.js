"use strict";
const { DncAndSubscriptionServices } = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');
const blockingPromotionalMail = async (req, res) => {
  let responseObject = {};
  try {
    const response = await DncAndSubscriptionServices.blockingPromotionalMail(
      req.body
    );
    responseObject = Util.response(
      response.code,
      response.data,
      response.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "blockingPromotionalMail",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = blockingPromotionalMail;
