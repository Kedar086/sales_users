'use strict';
const MessagePublisher = require('../../utils/message_publisher');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const toggleUserPurchaseRedeemMode = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {
        let { userId, status } = requestObject;
        status = status == 'verified' ? 'unblock' : 'block';        
        MessagePublisher.publish('USER_BLOCK_UNBLOCK', { userId, status });        
        responseObject.code = responseCode.SUCCESS;
        
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = toggleUserPurchaseRedeemMode;