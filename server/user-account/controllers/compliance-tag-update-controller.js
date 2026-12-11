"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const {logger} = require("../../utils/logger");
const path = require("path");
const responseCode= require('../../utils/response-code');

const ComplianceTagUpdate = async (req, res) => {
  let responseObject = {};
  try {
    let params = req.body;
    const updatedComplianceTag = await services.complianceTagUpdateService(params);
    responseObject = Util.response(
        updatedComplianceTag.code,
        updatedComplianceTag.data,
        updatedComplianceTag.message
    );
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "ComplianceTagUpdate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = ComplianceTagUpdate;
