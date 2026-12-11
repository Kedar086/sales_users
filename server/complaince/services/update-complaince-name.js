"use strict";
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const RawQueries = require("../dao-manager/raw-queries-dao");

const updateComplainceName = async (name, userId) => {
  let responseObject = Util.responseFormat();
  try {
    responseObject.data = await RawQueries.updateComplainceName(name, userId);
    return responseObject;
  } catch (error) {
    // console.log("err:::::::::", error)
    throw error;
  }
};

module.exports = updateComplainceName;
