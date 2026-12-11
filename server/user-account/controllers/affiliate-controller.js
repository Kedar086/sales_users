"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode = require('../../utils/response-code');



const addAffiliate = async (req, res) => {
  let responseObject = {};
  try {
    const userAffiliate= await services.affiliateService.addAffiliate(req.body);
    responseObject = Util.response(
      userAffiliate.code,
      userAffiliate.data,
      userAffiliate.message
    );
    responseObject.status = userAffiliate.status;
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "addAffiliate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};




const getAffiliate = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.affiliateService.getAffiliateById(req.query)
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
    responseObject.status = userAccount.status;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "addAffiliate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

const editAffiliate = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.affiliateService.editAffiliate(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
    responseObject.status = userAccount.status;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "editAffiliate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

const listAffiliate = async (req, res) => {
  let responseObject = {};
  try {
    const userAccount = await services.affiliateService.listAffiliate(req.body);
    responseObject = Util.response(
      userAccount.code,
      userAccount.data,
      userAccount.message
    );
    responseObject.status = userAccount.status;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "listAffiliate",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};

  
module.exports = {addAffiliate , editAffiliate, listAffiliate, getAffiliate}

