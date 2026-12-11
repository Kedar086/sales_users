"use strict";
const { gameLogServices } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const logger = require("../../utils/logger").logger;
const path = require("path");

const downloadGameLogs = async (req, res) => {
  let response = Util.responseFormat(responseCode.SOME_INTERNAL_ERROR);
  try {
    let params = req.method === "GET" ? req.query : req.body;
    response = await gameLogServices.downloadGameLogs(params);
  } catch (error) {
    logger.error({
      err: error,
      methodName: "downloadGameLogs",
      fileName: path.basename(__filename),
    });
  }
  res.json(Util.response(response.code, response.data, response.message));
};

const downloadLogFile = async (req, res) => {
  let response = Util.responseFormat(responseCode.SOME_INTERNAL_ERROR);
  try {
    let params = req.method === "GET" ? req.query : req.body;
    response = await gameLogServices.downloadLogFile(params);
  } catch (error) {
    logger.error({
      err: error,
      methodName: "downloadLogFile",
      fileName: path.basename(__filename),
    });
  }
  res.json(Util.response(response.code, response.data, response.message));
};

module.exports = {
  downloadGameLogs,
  downloadLogFile,
};
