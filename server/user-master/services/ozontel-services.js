'use strict';
const {
    rawQueriesDao
} = require('../dao-manager');
const Utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');

module.exports = class OzontelServices {
    constructor() { }


    static async checkOzontelData({ agentId,mobile }) {
        try {
            let responseObj = Utils.responseFormat()
            let isVerify = 0;
            let agentDetail = await rawQueriesDao.fetchOzonetelUser(agentId);
            if (agentDetail && 'user_id' in agentDetail ) {
                let userData = await rawQueriesDao.fetchMobileVerifiedUser(mobile);
                if (userData && 'userId' in userData ) {
                    if (agentDetail.mobile == mobile) {
                        isVerify = agentDetail.isMobileVerified ? 1:0
                    } else if (agentDetail.altNumber == mobile) {
                        isVerify = agentDetail.isAltMobileVerified ? 1:0
                    }
                    userData.isVerify = isVerify
                    responseObj.data.agentDetail = agentDetail
                    responseObj.data.userData = userData
                } else {
                    responseObj.data.agentDetail = agentDetail
                    responseObj.data.userData = {
                        isVerify: false,
                        user_name : mobile
                    }
                }
            } else {
                responseObj.code = responseCode.USER_NOT_FOUND
            }
            return responseObj;
        } catch (error) {
            throw (error)
        }
    }

  
}