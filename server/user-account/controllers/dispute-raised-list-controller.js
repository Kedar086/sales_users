"use strict";
const { DisputeRaisedServices } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

const disputeRaisedList = async (req, res) => {
  try {
    let response = await DisputeRaisedServices.disputeRaisedList(req.query);
    res.json(Util.response(response.code, response.data, response.message));
  } catch (error) {
    logger.error({
      err: error,
      methodName: "disputeRaisedList ",
      fileName: path.basename(__filename),
    });
    res
      .status(500)
      .json(Util.response(responseCode.SOME_INTERNAL_ERROR, {}, error.message));
  }
};

module.exports = disputeRaisedList;
