"use strict";
const { DisputeRaisedServices } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

const disputeRequestApprove = async (req, res) => {
  try {
    let response = await DisputeRaisedServices.disputeRequestApprove(req.body);
    res.json(Util.response(response.code, response.data, response.message));
  } catch (error) {
    logger.error({
      err: error,
      methodName: "disputeRequestApprove ",
      fileName: path.basename(__filename),
    });
    res
      .status(500)
      .json(Util.response(responseCode.SOME_INTERNAL_ERROR, {}, error.message));
  }
};

module.exports = disputeRequestApprove;
