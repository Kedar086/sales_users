'use strict';
const {
    userDao,
    userProfileDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const util = require('../../utils/utils');
const constant = require('../../utils/constants');

const sendEmailverification = async (requestObject) => {
    let response = {
        code: responseCode.ALREADY_EMAIL_VERIFIED,
        data: {},
        message: ''
    };
    try {
        let query = {
            userId: requestObject.userId,
            isEmailVerified: 0
        };
        let userProfileObj = await userProfileDao.findOne(query, ['userId', 'isEmailVerified']);
        if (userProfileObj) {
            let userObj = await userDao.findOne({userId: requestObject.userId}, ['userId', 'userName', 'email', 'activationCode', 'modifiedOn']);
            let activationCode = userObj.activationCode;
            if (requestObject.resend == false || (util.timeDiff(userObj.modifiedOn) > constant.RESEND_OTP_TIME)) {
                activationCode = util.generateOtp();
                await userDao.update({
                    userId: requestObject.userId
                }, {
                    activationCode: activationCode
                });
            }
            util.post(constant.SEND_EMAIL, {
                userId: requestObject.userId,
                devName: constant.OTP_EMAIL_USER_ACTIVATION,
                email: userObj.email || requestObject.email,
                templateData: {
                    activationCode: String(activationCode)
                }
            });
            response.code = responseCode.SUCCESS;
        }
        response.data.otpExpireTime = constant.RESEND_OTP_TIME;
        responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
        response.data.attemptLeft = requestObject.attemptLeft;
        if (response.code == responseCode.SUCCESS)
            response.message = responseMessage[responseCode.OTP_RESEND]

        if (requestObject.attemptLeft == 0) {
            response.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
        }
    } catch (error) {
        throw error;
    }
    return response;
}
module.exports = sendEmailverification;