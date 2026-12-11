"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");

const interchangeMobile = async (req, res) => {
  let responseObject = {};
  try {
    let {userId,mobile}=req.body;
    const userAccount = await services.interchangeMobileService(userId,mobile);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "interchangeMobile",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

module.exports = interchangeMobile;
