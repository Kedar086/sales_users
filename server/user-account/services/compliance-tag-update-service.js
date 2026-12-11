"use strict";
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const responseMessage = require('../../utils/response-message');
let cpuserProfileDao = require("../dao-manager/cp-user-profile-dao");
const {logger} = require("../../utils/logger");
const path = require("path");

//================================= Get Users Source Service ===================
// It will fetch data frome cp_source database according to the user_ids array.
const ComplianceTagUpdateService = async (requestObj) => {
    let responseObject = Util.responseFormat();
    try {
         const {userId,complianceTag} = requestObj;
         let updateOrNot= await cpuserProfileDao.update({userId},{complianceTag})
         logger.info("Updated OR Not : ")
         logger.info(updateOrNot)
         if(updateOrNot[0]==0){
          responseObject=Util.responseFormat(responseCode.SUCCESS,{},responseMessage[responseCode.COMPLIANCETAG_ALREADY_UPDATED]);
          logger.info(responseObject);
        }else{
          logger.info("updated Successfully")
          responseObject=Util.responseFormat(responseCode.SUCCESS,{},responseMessage[responseCode.COMPLIANCETAG_UPDATED_SUCCESSFULLY]);
         }
        
    } catch (error) {
      logger.error({
        err: error,
        methodName: "ComplianceTagUpdateService",
        fileName: path.basename(__filename),
      });
      responseObject.code = responseCode.SOME_INTERNAL_ERROR;
      responseObject.message = error.message;
    }
    return responseObject;
  };

  module.exports=ComplianceTagUpdateService