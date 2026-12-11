"use strict";
const responseCode = require("../../utils/response-code");
const Util = require('../../utils/utils');
const logger = require("../../utils/logger").logger;
const path = require("path");
const {
  userDao,
  userProfileDao
} = require('../dao-manager');
const {Op} = require('sequelize')

const mobileBlockService = async (requestObject) => {
    
  try {
    
    let reqObj={
        status:false
        
    };
    let response = Util.responseFormat();

    let query = {
      [Op.or] : [
        {mobile: requestObject.mobile}, 
        {alternateNumber: requestObject.mobile}
      ] 
    };

    let params = {
      query,
      attributes: ['userId']
    }
    let mobileDetails = await userProfileDao.find(params);
    
    if(!mobileDetails){
      response.code = responseCode.USER_NOT_FOUND;
      return response
    }
    
    logger.info({mobileDetails, methodName: 'mobileBlockService'});
    
    for(let detail of mobileDetails){
      let query = {userId: detail.userId};
      
      let userDetail = await userDao.findOne(query, ['userId','status']);
      
      if (userDetail.status =='blocked' || userDetail.status =='temp blocked' || userDetail.status =='fixed blocked') {
        reqObj={
            status:true,
        }
        break;
      }
    }

    response.data=reqObj;
    return response

  } catch (error) {
    logger.error({
      error: error,
      stack: error.stack,
      methodName: "mobileBlockService",
      fileName: path.basename(__filename),
    });
    throw error;
  }
};

module.exports = mobileBlockService;
