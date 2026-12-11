"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
let customDataDao = require("../dao-manager/custom-data-dao");
const Sequelize = require("sequelize");
const { getAffiliateDetails, addAffiliateDetails, getAffiliateDetailsById, updatedAffiliateDetails, getAffiliates, insertProfileRemarksBlockData,getUserInfo} = require("../dao-manager/raw-queries-dao");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const _= require('lodash');
const {userSourceDao, userDao}= require('../dao-manager')
const {insertUserSourceDetail} = require('../../user-master/dao-manager/raw-queries-dao');
const Op = Sequelize.Op;
const format = require("string-template");

const addAffiliate = async ({ affiliateName, status }) => {
  let response = Util.responseFormat();
  try {
    // Fetching affiliate details
    const affiliate = await getAffiliateDetails(affiliateName);

    if (affiliate)
      return (response = Util.response(responseCode.AFFILIATE_ALREADY_EXIST));
    // Fetching user details based on mobile number
    console.log(status);
    await addAffiliateDetails(affiliateName, status);
    response = Util.response(
      responseCode.SUCCESS,
      {},
      responseMessage[responseCode.AFFILIATE_ADDED_SUCCESS]
    );
  } catch (error) {
    response.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "addAffiliate",
      fileName: path.basename(__filename),
    });
  }
  return response;
};

const getAffiliateById = async ({ affiliateId }) => {
  let response = Util.responseFormat();

  try {
    const affiliate = await getAffiliateDetailsById(affiliateId);
    if (!affiliate) response = Util.response(responseCode.NO_AFFILIATE_FOUND);

    response = Util.response(responseCode.SUCCESS, affiliate);
  } catch (error) {
    logger.error({
      err: error,
      methodName: "getAffiliateById",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
  }
  return response;
};

const editAffiliate = async ({ affiliateId, status }) => {
  let response = Util.responseFormat();
  try {
    // Fetching affiliate details

    const affiliate = await getAffiliateDetailsById(affiliateId);
    if (!affiliate) response = Util.response(responseCode.NO_AFFILIATE_FOUND);

    // Fetching user details based on mobile number

    await updatedAffiliateDetails(affiliateId, status);
    response = Util.response(
      responseCode.SUCCESS,
      {},
      responseMessage[responseCode.AFFILIATE_SUCCESS_UPDATE]
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "editAffiliate",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
  }
  return response;
};

const listAffiliate = async () => {
  let response = Util.responseFormat();
  try {
    let columns = [
      { header: "Id", key: "affiliateId", type: "string", isVisible: true },
      {
        header: "Affiliate Name",
        key: "affiliateName",
        type: "string",
        isVisible: true,
      },
      { header: "Status", key: "status", type: "string", isVisible: true },
      {
        header: "Action",
        type: "action",
        data: [
          {
            name: "Edit",
            dialog: "popup",
            url: "/user/approve-user-mobile-change",
          },
        ],
        isVisible: true,
      },
    ];
    // let query = `select * from cp_affiliate  order by affiliate_id desc`;

    // // Fetching list of name change requests based on input
    // const [list] = await cardPlayPool.query(query);

    let list = await getAffiliates();
    if (list.length === 0)
      response = Util.response(responseCode.No_Record_Found);
    list = _.filter(list, function (elem) {
      let result = elem.status == 1 ? "Active" : "Inactive";
      elem.status = result;
      return elem;
    });
    // attaching data to the response
    response.data.columns = columns;
    response.data.list = list;
  } catch (error) {
    logger.error({
      err: error,
      methodName: "listAffiliate",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
  }
  return response;
};






module.exports = {
  addAffiliate,
  editAffiliate,
  listAffiliate,
  getAffiliateById,

};

