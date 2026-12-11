'use strict';
const { rawQueriesDao, userOtpVerificationDao } = require('../dao-manager');
const config = require('../../../bin/config');
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const moment = require('moment');
const constant = require('../../utils/constants');
const logger = require('../../utils/logger').logger;
const responseMessage = require('../../utils/response-message');
const UserAccountActionServices = require('./user-account-action-service');
const communication = require("../../utils/communication")

class OtpServices {

    static getModuleName(reqPath) {
        return reqPath.includes('responsibleGaming') ? 'RESPONSIBLE_GAMING' : reqPath.includes('deleteAccount') ? 'DELETE_ACCOUNT' : '';
    }

    // This method sends otp to the user either by getting userId (from the `userId` field) or mobile/email (from the `user` field) from the request parameters.
    static async sendOtp (request) {
        let { userId, user, resend = false, attemptLeft = -1, domainKey = 'igame.com', module = ''} = request;

        let responseObject = utils.responseFormat();
        try {
            let userData = {};
            if (!userId) {
                userData = utils.getUserDataType(user);
                userData.nid = 0
            } else {
                userData.userId = userId;
                userData.userDataType = 'MOBILE_NO';
            }
            let userDetails = await rawQueriesDao.getUserData(userData) || {};
            let networkId = userDetails.nid
            if ( (!Object.entries(userDetails).length) || (userDetails.nid && userDetails.nid != networkId) ) {
                responseObject.code = responseCode.USER_NOT_FOUND
            }
            else {
                let source = '';
                userId = userDetails.userId;

                if (user)
                    source = user;
                else {
                    if (userDetails.mobile == '' || userDetails.mobile == '0') {
                        responseObject.code = module == 'DELETE_ACCOUNT' ? responseCode.ADD_MOBILE_TO_DELETE_ACCOUNT : responseCode.MOBILE_NOT_EXISTS;
                        return responseObject;
                    }
                    source = userDetails.mobile;
                }
    
                if (userDetails && userDetails.status === 'blocked') {
                    responseObject.code = responseCode.BLOCK
                    return responseObject
                }

                module = module || 'RESPONSIBLE_GAMING';
                let otpDetails = await userOtpVerificationDao.findOne({userId: userDetails.userId, module});
                
                let token = otpDetails && otpDetails.transactionToken;
                if (!otpDetails || resend == false || (utils.timeDiff(otpDetails.lastOtpSentOn) > constant.RESEND_OTP_TIME)) {
                    token = utils.random();
                    await userOtpVerificationDao.findOneAndUpdate(
                    { userId, module },
                    {
                        transactionToken: token,
                        source,
                        verified: false,
                        attempt: 0,
                        lastOtpSentOn: new Date()
                    }, { new: true, upsert: true, useFindAndModify: false });
                }

                let platform = (userData.userDataType == 'EMAIL_ID' && 'email') || (userData.userDataType == 'MOBILE_NO' && 'mobile');
                switch (platform) {
                    case 'mobile':
                        let params = {
                            userId: parseInt(userId),
                            devName: constant.IGAME,
                            networkId,
                            
                            templateData: {
                                code: token,
                                source: domainKey || constant.IGAME,
                                appCode,
                            }
                        }
                        await utils.sendOtpSms(params);
                        responseObject.message = module == 'DELETE_ACCOUNT' ? `Please enter the OTP, sent on your registered mobile number <b>${utils.maskMobile(userDetails.mobile)}</b>` : `OTP has been sent to ${utils.maskMobile(userDetails.mobile)}`;
                        break;
                    case 'email':
                        utils.post(constant.SEND_EMAIL, {
                            userId: parseInt(userId),
                            devName: constant.OTP_EMAIL_USER_ACTIVATION,
                            templateData: {
                                activationCode: String(token)
                            }
                        });
                        responseObject.message = "OTP has been sent to " + utils.maskemail(userDetails.email);
                        break;
                }
                responseObject.code = responseCode.SUCCESS;
                responseObject.data.otpExpireTime = constant.RESEND_OTP_TIME;
                responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
                responseObject.data.attemptLeft = attemptLeft;
                responseObject.data.userId = userId;
                responseObject.data.userName = userDetails.userName;
                if (attemptLeft == 0)
                    responseObject.message = responseMessage[responseCode.MAX_REDEND_EXCEED];
            }
        } catch (error) {
            throw error;
        }
        return responseObject;
    }

    static async updateFailedAttempt(userId, module, attempt, code) {
        try {
            let allowedAttempt = config.allowedAttempt;
            let dataToUpdate = {};
            dataToUpdate.attempt = attempt;
            if (code != 200 && attempt <= allowedAttempt['LOGIN_SEND_OTP']) {
                dataToUpdate.lastFailedAttempt = utils.mysqlDate()
            }
            await userOtpVerificationDao.update({ userId, module }, dataToUpdate);
        } catch (error) {
            throw error;
        }
    }

    static async verifyOtp(request) {
        let response = utils.responseFormat();
        try {
            let reqData = request;
            let userDetails = await rawQueriesDao.getUserData(reqData);

            if (!userDetails || Object.keys(userDetails).length == 0) {
                // send error user not found
                response.code = responseCode.USER_NOT_FOUND;
                return response
            }

            // if (userDetails.nid && userDetails.nid !== request.networkId)
            // {
            //     response.code=responseCode.ACTION_NOT_ALLOWED;
            //     return response;
            // }
            
            let attempt = 0;
            let { module = '' } = reqData;
            module = module || 'RESPONSIBLE_GAMING';

            let otpDetails = await userOtpVerificationDao.findOne({userId: userDetails.userId, module});

            if (otpDetails) {
                let timeToBlock = config.timeToBlock;
                let allowedAttempt = config.allowedAttempt;
                let currentTime = moment(new Date());
                let lastUpdatedTime = moment(otpDetails.lastFailedAttempt);
                let diffTime = currentTime.diff(lastUpdatedTime, 'minutes');

                if (diffTime >= timeToBlock['LOGIN_SEND_OTP'] && otpDetails)
                    otpDetails.attempt = 0;

                if (diffTime <= timeToBlock['LOGIN_SEND_OTP'] && otpDetails.attempt >= allowedAttempt['LOGIN_SEND_OTP']) {
                    let unblockTime = moment(lastUpdatedTime).add(timeToBlock['LOGIN_SEND_OTP'], 'minutes').tz("Asia/Kolkata").format('hh:mm A');

                    attempt = otpDetails.attempt + 1;
                    response.code = responseCode.ATTEMP_EXCEED;
                    response.message = responseMessage[responseCode.ATTEMP_EXCEED] + unblockTime;
                } else if (reqData.code && otpDetails.transactionToken != reqData.code) {
                    attempt = otpDetails.attempt + 1;
                    let attemptLeft = allowedAttempt['LOGIN_SEND_OTP'] - attempt;
                    response.code = responseCode.INVALID_OTP;
                    response.message = responseMessage[responseCode.INVALID_OTP];
                    if (attemptLeft != -1) {
                        response.data.attemptLeft = attemptLeft;
                        response.message += attemptLeft + responseMessage[responseCode.ATTEMPT_REMAIING]
                    }
                    if (attemptLeft == 0) {
                        let unblockTime = moment(lastUpdatedTime).add(timeToBlock['LOGIN_SEND_OTP'], 'minutes').tz("Asia/Kolkata").format('hh:mm A');

                        response.data.attemptLeft = 0;
                        response.code = responseCode.ATTEMP_EXCEED 
                        response.message = responseMessage[responseCode.ATTEMP_EXCEED] + unblockTime
                    }
                } else if (reqData.code && utils.timeDiff(otpDetails.lastOtpSentOn) > constant.RESEND_OTP_TIME) {
                    attempt = otpDetails.attempt + 1;
                    response.code = responseCode.OTP_EXPIRED;   
                } else {
                    let usrDetails = utils.filter(userDetails, ['userId', 'userName']);
                    await userOtpVerificationDao.update({
                        userId: userDetails.userId,
                        module 
                    }, { verified: true });
                    usrDetails.verified = 1;
                    if (module == 'DELETE_ACCOUNT') {
                        let raiseDeleteRequestRes = await UserAccountActionServices.deleteAccountRequest({ userId: userDetails.userId, status: 'DELETE-INITIATED' });
                        logger.info({raiseDeleteRequestRes}, '-> raiseDeleteRequestRes');
                        response.code = raiseDeleteRequestRes.code;
                        response.message = responseMessage[raiseDeleteRequestRes.code];
                    }
                    response.data = usrDetails;
                }
                await this.updateFailedAttempt(userDetails.userId, module, attempt, response.code);
            } else
                response.code = responseCode.OTP_FIRST_REQUEST;

            return response;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = OtpServices;