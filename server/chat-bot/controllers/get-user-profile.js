"use strict";

const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");
const getProfileService = require("../services");

const getUserProfile = async (req, res) => {
  let responseObject = Util.responseFormat();
  try {
    console.log(req.query);
    let response = await getProfileService.getUserProfile(req.query.user_id);
    res.json(Util.response(response.code, response.data, response.message));
  } catch (error) {
    logger.error({
      err: error,
      methodName: "getUserProfile",
      fileName: path.basename(__filename),
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

module.exports = getUserProfile;

/**********************/
if (require.main === module) {
  (function () {
    var req = {},
      res = {
        json: function (result) {
          console.log(JSON.stringify(result, null, 2));
        },
      };
    getUserProfile(req, res);
  })();
}
