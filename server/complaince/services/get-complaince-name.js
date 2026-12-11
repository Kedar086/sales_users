"use strict";
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const RawQueries = require("../dao-manager/raw-queries-dao");

const getComplaince = async () => {
  let responseObject = Util.responseFormat();
  try {
    responseObject.data = await RawQueries.getComplaince();
    return responseObject;
  } catch (error) {
    // console.log("err:::::::::", error)
    throw error;
  }
};

module.exports = getComplaince;
