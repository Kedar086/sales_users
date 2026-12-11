"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode= require('../../utils/response-code');
const adminRemarksFetch = async (req, res) => {
  let responseObject = Util.response();
  try {
    const response = await services.adminRemarksFetchService.adminRemarksFetch(req.body);
    responseObject = Util.response(
      response.code,
      response.data,
      response.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "adminRemarksFetch",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

const masterAdminRemarksFetch = async (req, res) => {
  let responseObject = Util.response();
  try {
    const response = await services.adminRemarksFetchService.masterAdminRemarksFetch();
    responseObject = Util.response(
      response.code,
      response.data,
      response.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarksFetch",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = { adminRemarksFetch, masterAdminRemarksFetch }
