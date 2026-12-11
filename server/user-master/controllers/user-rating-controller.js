"use strict";
const { UserRatingServices } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

class UserRatingController {

  /*
    Controller Method to update user nps rating and user nps status
  */
  static async userRating(req, res) {
    let responseObject = {};
    try {
      let response = await UserRatingServices.userRating(req.body);
      responseObject = Util.response(
        response.code,
        response.data,
        response.message
      );
    } catch (error) {
      logger.error({
        err: error,
        methodName: "userRating",
        fileName: path.basename(__filename),
      });
      responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
  }

  /*
    Controller Method to update user nps rating skip count and  user nps status
  */
  static async userRatingSkipCount(req, res) {
    let responseObject = {};
    try {
      let requestBody = req.body;
      let response = await UserRatingServices.userRatingSkip(requestBody);
      responseObject = Util.response(
        response.code,
        response.data,
        response.message
      );
    } catch (error) {
      logger.error({
        err: error,
        methodName: "userRatingSkip",
        fileName: path.basename(__filename),
      });
      responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
  }
}

module.exports = UserRatingController;
