'use strict';
const {
    mobileVerificationDao,
    userProfileDao
} = require('../dao-manager');
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const constant = require('../../utils/constants');

const checkMobileVerificationCode = async ({
    userId,
    alternate,
    code,
    clientName,
    attemptLeft = -1
}) => {
    let response = {
        code: responseCode.OTP_FIRST_REQUEST,
        data: {},
        message: ''
    };
    try {
        let query = {
            userId: userId
        };
        let mobileDoc = await mobileVerificationDao.findOne(query);

        if (mobileDoc) {
            response.code = responseCode.MOBILE_ALREADY_VERIFIED;
            if (!((!alternate && mobileDoc.verified) || (alternate && mobileDoc.alternateMobileVerification))) {
                let diff = util.timeDiff(mobileDoc.modifiedOn);
                response.code = responseCode.OTP_EXPIRED;

                if (diff <= constant.RESEND_OTP_TIME) {
                    response.code = responseCode.INVALID_OTP;
                    response.message =responseMessage[responseCode.INVALID_OTP];

                    if (attemptLeft != -1) {
                        response.data.attemptLeft = attemptLeft;
                        response.message += attemptLeft + responseMessage[responseCode.ATTEMPT_REMAIING]
                    }
                    if (!((alternate && code != mobileDoc.alternateNumberToken) || (!alternate && mobileDoc.transactionToken != code))) {
                        let dataToUpdate = {
                            verified: 1
                        };
                        let profileUpdate = {
                            isMobileVerified: 1
                        };

                        if (alternate) {
                            dataToUpdate = {
                                alternateMobileVerification: 1
                            };
                            profileUpdate = {
                                isAltMobileVerified: 1
                            };
                        }

                        await Promise.all([ mobileVerificationDao.update(query, dataToUpdate), userProfileDao.update(query, profileUpdate )]);

                        util.post(constant.API_CREDIT_SIGNUP_BONUS, {
                            userId: userId,
                            bonusCode: constant.VERIFY_MOBILE_BONUS_CODE,
                            isInternal : true,
                            refTxnId: `mobile_${userId}`,
                            clientName
                        });
                        response.code = responseCode.SUCCESS;
                        response.message =responseMessage[responseCode.SUCCESS];
                    }
                }
            }
        }

    } catch (error) {
        throw error;
    }
    return response;
}
module.exports = checkMobileVerificationCode;











































