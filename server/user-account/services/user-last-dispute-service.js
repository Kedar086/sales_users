"use strict";
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const { raw } = require("joi/lib/types/lazy");
const logger = require('../../utils/logger').logger;
const path = require('path');
const responseMessage = require("../../utils/response-message");


const getUserLastDisputeService = async(requestObject)=>{

    let responseObject = Util.responseFormat();
    try {
    
      let message='';
      let lastDisputeData= await rawQueriesDao.getUserLastDisputeDao(requestObject.userId);
      console.log(lastDisputeData)

      if(lastDisputeData){
        message=`User Raised dispute on ${lastDisputeData.disputeTime}, REF NO  ${lastDisputeData.id}` 
      }
      responseObject = Util.responseFormat(responseCode.SUCCESS,message,responseMessage[responseCode.SUCCESS])
      


    } catch (error) {
        logger.error({
            err: error,
            methodName: "userMobileChangeApprove",
            fileName: path.basename(__filename),
        })
    }
    return responseObject;
}

module.exports=getUserLastDisputeService;