'use strict';

const {
    userDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const utils = require('../../utils/utils');
const constants = require('../../utils/constants');


const changePassword = async (requestObject) => {
    let responseObject = {};
    try {
        let isValid = await userDao.findOne({password: requestObject.currentPassword, userId: requestObject.userId},['userId']);
        if (isValid != null) {
            await userDao.update( {userId: requestObject.userId},{password: requestObject.newPassword,hasTempPass:"0"});
            await utils.sendEventSms({
                userId:requestObject.userId,
                type:constants.MESSAGE_VARIANTS.sms_types.updatePassword
            })
            responseObject.code = responseCode.SUCCESS;
            responseObject.data = {};
        }else {
            responseObject.code = responseCode.CURRENT_PASSWORD_INCORRECT;
            responseObject.data = {};
        }
    } catch (error) {
        console.log("error::",error.message)
        throw error;
    }

    return responseObject

};


module.exports = changePassword;

