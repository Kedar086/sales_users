'use strict';
const {
    mobileVerificationDao,
    userProfileDao
} = require('../dao-manager');
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const constant = require('../../utils/constants');
const communication = require("../../utils/communication")

const sendMobileVerification = async ({
    userId,
    source,
    alternate,
    resend,
    attemptLeft = -1,
    domainKey = 'igame.com'
}) => {
    let responseObject = {
        code: responseCode.MOBILE_ALREADY_VERIFIED,
        data: {},
        message: ''
    };
    try {
        let query = {
            userId: parseInt(userId)
        };
        let userProfileObj = await userProfileDao.findOne(query, ['alternateNumber', 'mobile']);
        if(userProfileObj){
            let mobile = (alternate) ? userProfileObj.alternateNumber : userProfileObj.mobile;

            if (mobile) {
                let [doc, created] = await mobileVerificationDao.findOrCreate(query, {
                    transactionToken: '',
                    userId,
                    imgSrc: '',
                    created : new Date()
                });
                if (!((!created && alternate && doc.alternateMobileVerification) || (!created && !alternate && doc.verified))) {
                    responseObject.code = responseCode.SUCCESS;
                    let token = (alternate) ? doc.alternateNumberToken : doc.transactionToken;
                    
                    if (resend == false || ((util.timeDiff(doc.modifiedOn) > constant.RESEND_OTP_TIME) || created) || token == null) {
                        token = util.generateOtp();
                        let docToUpdate = {
                            modifiedOn: new Date()
                        };
                        if (alternate) {
                            docToUpdate.alternateNumberToken = token;
                            docToUpdate.alternateMobile = mobile;
                        } else {
                            docToUpdate.transactionToken = token;
                            docToUpdate.mobile = mobile;
                        }
                        await mobileVerificationDao.update(query, docToUpdate)
                    }
                const params =  {
                    userId: parseInt(userId),
                    devName: constant.IGAME,
                    mobile: mobile,
                    templateData: {
                        code:token,
                        source: domainKey || constant.IGAME,
                    },
                }
                await util.sendOtpSms(params);
                } else if((userProfileObj) && ( alternate && doc.alternateMobileVerification)||(!alternate &&doc.verified)){
                    responseObject.code = responseCode.MOBILE_ALREADY_VERIFIED;
                }
                else {
                    responseObject.code = responseCode.USER_NOT_FOUND;
                }
            } else {
                responseObject.code = responseCode.MOBILE_NOT_EXISTS;
            }

        }else{
            responseObject.code = responseCode.USER_NOT_FOUND;
            responseObject.data={};
        }
        responseObject.data.otpExpireTime = constant.RESEND_OTP_TIME;
        responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
        responseObject.data.attemptLeft = attemptLeft;
        if (responseObject.code == responseCode.SUCCESS)
            responseObject.message = responseMessage[responseCode.OTP_RESEND]
        if (attemptLeft == 0) {
            responseObject.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
        }
    } catch (error) {
        throw error;
    }
    return responseObject;
};

const getDevName = ( source) => {
    let devName = constant.IGAME;
    if (source === 'igamelive')
        devName = constant.IGAME_LIVE;
    else if (source === 'igamein')
        devName = constant.IGAME_IN;
    else if (source === 'igamegames')
        devName = constant.IGAME_GAMES;
    return devName;
}

module.exports = sendMobileVerification;