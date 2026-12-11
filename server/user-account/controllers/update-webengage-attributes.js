"use strict";
const { updateWebengageAttributesService } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

const updateWebengageAttributes = async (req, res) => {
  let responseObject = {};
  try {
    const response = await updateWebengageAttributesService.updateUsersWebengageAttributes(req.body);
    responseObject = Util.response(
      response.code,
      response.data,
      response.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "updateWebengageAttributes",
      fileName: path.basename(__filename),
    });
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, {});
  }
  return res.json(responseObject);
};

module.exports = updateWebengageAttributes;
