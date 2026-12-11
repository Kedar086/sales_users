"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode = require('../../utils/response-code');



const approveAffiliateTags = async (req, res) => {
  let responseObject = {};
  try {
    
    const affiliateResp = await services.approveAffiliateTags(req.body);
    responseObject = Util.response(
      affiliateResp.code,
      affiliateResp.data,
      affiliateResp.message
    );
    
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "approveAffiliateTags",
      fileName: path.basename(__filename),
    });
  }
  return res.json(responseObject);
};



const addAffiliatecsv = async (req, res) => {
    let responseObject = {};
    try {
      let files = req.files;

       let adminId=req.body.adminId;
     
      const userAccount = await services.addAffiliatecsv(files,adminId);
      responseObject = Util.response(
        userAccount.code,
        userAccount.data,
        userAccount.message
      );
      responseObject.status = userAccount.status;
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


//=========================== Get Pending Affiliate Tags For  Approval ============================
// By Using this () you will get all Pending Affiliate Tags For  Approval
const getPendingAffiliateApproval = async (req, res) => {
    let responseObject = {};
    try {
  
      const pendingAffiliateList = await services.getPendingAffiliateApprovalService();
      responseObject = Util.response(
        pendingAffiliateList.code,
        pendingAffiliateList.data,
        pendingAffiliateList.message
      );
      
    } catch (error) {
      responseObject.code = responseCode.SOME_INTERNAL_ERROR;
      logger.error({
        err: error,
        methodName: "getPendingAffiliateApproval",
        fileName: path.basename(__filename),
      });
    }
    return res.json(responseObject);
  };
  
  
  



  
  module.exports={getPendingAffiliateApproval,addAffiliatecsv,approveAffiliateTags}
