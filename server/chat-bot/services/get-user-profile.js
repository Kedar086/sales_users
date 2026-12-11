"use strict";
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const RawQueries = require("../dao-manager/raw-queries-dao");

const getUserProfile = async (id) => {
  let responseObject = Util.responseFormat();
  try {
    responseObject.data = await RawQueries.getUserProfile(id);
    return responseObject;
  } catch (error) {
    // console.log("err:::::::::", error)
    throw error;
  }
};

module.exports = getUserProfile;
