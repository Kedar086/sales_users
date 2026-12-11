"use strict";
const { GenericUserDetailService } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

class GenericUserDetailsController {
  /*
    Controller Method to fetch user details based on key attributes
  */
  static async genericUserInfo(req, res) {
    let responseObject = {};
    try {
      let requestBody = req.body;
      let response = await GenericUserDetailService.getUsersInfo(requestBody);
      responseObject = Util.response(
        response.code,
        response.data,
        response.message
      );
    } catch (error) {
      logger.error({
        err: error,
        methodName: "genericUserInfo",
        fileName: path.basename(__filename),
      });
      responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
  }
}

module.exports = GenericUserDetailsController;
