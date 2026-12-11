"use strict";

const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");
const getComplainceService = require("../services");

const getComplaince = async (req, res) => {
  let responseObject = Util.responseFormat();
  try {
    let response = await getComplainceService.getComplaince();
    const expectedArray = response.data.map((item, index) => ({
      key: index,
      value: item.name
    }));
    res.json(Util.response(response.code, expectedArray, response.message));
  } catch (error) {
    logger.error({
      err: error,
      methodName: "getComplaince",
      fileName: path.basename(__filename),
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

module.exports = getComplaince;

/**********************/
if (require.main === module) {
  (function () {
    var req = {},
      res = {
        json: function (result) {
          console.log(JSON.stringify(result, null, 2));
        },
      };
    getComplaince(req, res);
  })();
}
