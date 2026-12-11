'use strict';

const {
    userDao,
    userProfileDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const utils = require('../../utils/utils');
const constant = require('../../utils/constants');

const checkEmailverificationCode = async ({
    userId,
    code,
    clientName,
    attemptLeft = -1,
}) => {
    let responseObject = utils.responseFormat(responseCode.ALREADY_EMAIL_VERIFIED);
    try {
        let query = {
            userId,
            isEmailVerified: 0
        };       
        let userProfileObj = await userProfileDao.findOne(query, ['userId', 'isEmailVerified']);
        if (userProfileObj) {
            responseObject.code = responseCode.INVALID_OTP;

            let userObj = await userDao.findOne({
                userId: userId,
            }, ['activationCode']);

            if (userObj.activationCode == code) {               
                await Promise.all([userDao.update({
                    userId: userId,
                    activationCode: code
                }, {
                    status: 'active'
                }), userProfileDao.update({
                    userId
                }, {
                    isEmailVerified: 1
                })]);

                let aa= await utils.post(constant.API_CREDIT_SIGNUP_BONUS, {
                    userId: userId,
                    bonusCode: constant.VERIFY_EMAIL_BONUS_CODE,
                    isInternal : true,
                    refTxnId: `email_${userId}`,
                    clientName
                });
                
                responseObject.code = responseCode.SUCCESS;
            } else {
                responseObject.message =responseMessage[responseCode.INVALID_OTP];
                if (attemptLeft != -1) {
                    responseObject.data.attemptLeft = attemptLeft;
                    responseObject.message += attemptLeft + responseMessage[responseCode.ATTEMPT_REMAIING]
                }
            }
        }
    } catch (error) {
        throw error;
    }
    return responseObject
}
module.exports = checkEmailverificationCode;
if (require.main == module) {
    let req = {
            body: {
                userId: '14',
                code: 583723
            },
            query: {}
        },
        res = {
            json: function (d) {
                console.log(d)
            }
        };
    checkEmailverificationCode(req.body)
}