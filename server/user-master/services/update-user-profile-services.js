'use strict';
const {
    userProfileDao, userAddressDao, userDao, mobileVerificationDao,
    rawQueriesDao, networkUsersDao, userMasterDao, approverDao
} = require('../dao-manager');

const responseCode = require('../../utils/response-code');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const util = require('../../utils/utils');
const config = require('../../../bin/config');
const visitorQueue = require('../../utils/visitor-queue-rabbit');
const constant = require('../../utils/constants');
const logger = require('../../utils/logger').logger;
const path = require('path');
const responseMessage = require('../../utils/response-message');
const gethashValueFromRedis = require('../../utils/get-sys-props-from-redis');
const { SYSTEM_PROPERTY_KEY, SYSTEM_PROPERTIES } = require('../../utils/constants');

function stringToArray(str) {
    let arr = str.split(",");
    let trimed_domain = [];
    arr.map(domain => {
        trimed_domain.push(domain.trim())
    })
    return trimed_domain;
}

const validateUserEmail = async ({ email, userId }) => {
    try {
        const user = await userDao.findOne({
            email: email,
            user_id: { [Op.ne]: userId }
        });

        return !user; // Email already exists for another user.
    } catch (error) {
        console.error('Error validating user email:', error);
        return false; // An error occurred while validating the email.
    }
};

const validateUserName = async ({ userName, userId }) => {
    try {
        const user = await userDao.findOne({
            user_name: userName,
            user_id: { [Op.ne]: userId }
        });

        return !user; // Username already exists for another user.
    } catch (error) {
        console.error('Error validating user email:', error);
        return false; // An error occurred while validating the email.
    }
};


const userProfileUpdate = async (requestObject) => {
    const responseObject = util.responseFormat();
    try {
        const userInfo = {};
        const userProfileInfo = {};

        const userProfile = await userProfileDao.findOne({ userId: requestObject.userId });

        // update user info 
        if (typeof requestObject.userName != 'undefined' && requestObject.userName != '') {
            // check if username already exist
            if (!await validateUserName(requestObject)) {
                responseObject.code = responseCode.DUPLICATE_USER_NAME
                return responseObject
            }
            userInfo.userName = requestObject.userName;
            userProfileInfo.usernameChangeCount = (userProfile.usernameChangeCount || 0) + 1;
        }

        if (typeof requestObject.email != 'undefined' && requestObject.email != '') {
            // check if email already exist
            if (!await validateUserEmail(requestObject)) {
                responseObject.code = responseCode.DUPLICATE_EMAIL
                return responseObject
            }
            userInfo.email = requestObject.email;
        }

        // if userInfo is not empty then update userDao
        if (Object.keys(userInfo).length > 0) {
            userDao.update({ userId: requestObject.userId }, userInfo);
            let dataToUpdate = userInfo
            const result1 = await approverDao.updateMany({
                'approverId': requestObject.userId,
            }, dataToUpdate);
        }

        // update userProfile info
        if (typeof requestObject.firstName != 'undefined' && requestObject.firstName != '') {
            userProfileInfo.firstName = requestObject.firstName;
        }
        if (typeof requestObject.lastName != 'undefined' && requestObject.lastName != '') {
            userProfileInfo.lastName = requestObject.lastName;
        }
        if (typeof requestObject.mobile != 'undefined' && requestObject.mobile != '') {
            userProfileInfo.mobile = requestObject.mobile;
        }

        if (typeof requestObject.dateOfBirth != 'undefined' && requestObject.dateOfBirth != '') {
            userProfileInfo.dateOfBirth = requestObject.dateOfBirth;
        }

        if (typeof requestObject.gender != 'undefined' && requestObject.gender != '') {
            userProfileInfo.gender = requestObject.gender;
        }

        if (Object.keys(userProfileInfo).length > 0) {
            userProfileDao.update({ userId: requestObject.userId }, userProfileInfo);
            let userDetails = {
                email : requestObject.email,
                userName : requestObject.userName,
                mobile : requestObject.mobile
            }
            const result = await userMasterDao.update({
                'userId': requestObject.userId,
            }, userDetails);
        }

        responseObject.code = responseCode.SUCCESS;
        responseObject.message = 'Details saved successfully.';
        return responseObject;
    } catch (error) {
        throw error
    }
}

const updateUserProfile = async (requestObject) => {
    const responseObject = util.responseFormat();
    try {
        if (requestObject.appName == 'freerollUser' && !requestObject.isFreeRoll) {
            let params = { ...requestObject, ...{ isFreeRoll: true } }
            util.post(constant.API_USER_PROFILE_UPDATE, params)
        }
        const personalInfo = {};
        const bankingInfo = {};
        const addressInfo = {};
        const userInfoUpdate = {};

        const userProfileInfo = userProfileDao.findOne({ userId: requestObject.userId })


        const userDaoInit = userDao.findOne({ userId: requestObject.userId }, ['email', 'userName'])

        const userAddressInfo = userAddressDao.findOne({ userId: requestObject.userId })
        const userBankInfoData = await util.get(constant.BANK_INFO, {
            userId: parseInt(requestObject.userId)

        })

        const userBankInfo = userBankInfoData.data || {}

        let [userInfo, userAddInfo, usrInfo] = await Promise.all([userProfileInfo, userAddressInfo, userDaoInit])
        userAddInfo = userAddInfo || {}
        userInfo = userInfo || {}
        usrInfo = usrInfo || {}
        if (typeof requestObject.firstName != 'undefined' && requestObject.firstName != '') {
            if (typeof userInfo.firstName == 'undefined' || userInfo.firstName == '' || userInfo.firstName == null) {
                personalInfo.firstName = requestObject.firstName
            }
            if (typeof userBankInfo.firstName == 'undefined' || userBankInfo.firstName == '' || userBankInfo.firstName == null) {
                bankingInfo.firstName = requestObject.firstName
            }
        }
        if (typeof requestObject.lastName != 'undefined' && requestObject.lastName != '') {
            if (typeof userInfo.lastName == 'undefined' || userInfo.lastName == '' || userInfo.lastName == null) {
                personalInfo.lastName = requestObject.lastName
            }
            if (typeof userBankInfo.lastName == 'undefined' || userBankInfo.lastName == '' || userInfo.lastName == null) {
                bankingInfo.lastName = requestObject.lastName
            }
        }
        if (typeof requestObject.gender != 'undefined' && requestObject.gender != '') {
            if (typeof userInfo.gender == 'undefined' || userInfo.gender == '' || userInfo.gender == null) {
                personalInfo.gender = requestObject.gender
            }
        }
        if (typeof requestObject.userName != 'undefined' && requestObject.userName != '' && requestObject.networkId) {
            const userNameData = await userDao.findOne({ userId: requestObject.userName }, ['userName'])
            if (userNameData && 'userName' in userNameData) {
                responseObject.code = responseCode.DUPLICATE_USER_NAME
                return responseObject
            }
            userInfoUpdate.userName = requestObject.userName
        }
        if (typeof requestObject.mobile != 'undefined' && requestObject.mobile != '' && requestObject.networkId) {
            requestObject.phoneNo = requestObject.mobile
            if (await validateAlternateNo(requestObject)) {
                personalInfo.mobile = requestObject.mobile
            } else {
                responseObject.code = responseCode.DUPLICATE_MOBILE_NUMBER
                return responseObject
            }
        }
        if (typeof requestObject.email != 'undefined' && requestObject.email != '') {
            if (typeof usrInfo.email == 'undefined' || usrInfo.email == '' || usrInfo.email == null || userInfo.isEmailVerified == 0) {
                if (await validateEmail(requestObject)) // check email already not exist
                {
                    userInfoUpdate.email = requestObject.email
                } else {
                    responseObject.code = responseCode.DUPLICATE_EMAIL
                    return responseObject
                }
            }
        }

        if (typeof requestObject.dateOfBirth != 'undefined' && requestObject.dateOfBirth != '') {
            if (typeof userInfo.dateOfBirth == 'undefined' || userInfo.dateOfBirth == '' || userInfo.dateOfBirth == null || userInfo.dateOfBirth.startsWith('0000')) {
                personalInfo.dateOfBirth = new Date(requestObject.dateOfBirth)
                personalInfo.dob = new Date(requestObject.dateOfBirth).getFullYear()
            }
        }

        if (typeof requestObject.preferredNumber != 'undefined' && requestObject.preferredNumber != '') {
            // if (typeof userInfo.preferredNumber == 'undefined' || userInfo.preferredNumber == '' || userInfo.preferredNumber == null) {
            //     personalInfo.preferredNumber = requestObject.preferredNumber
            // }
            personalInfo.preferredNumber = requestObject.preferredNumber
        }
        if (typeof requestObject.alternateNumber != 'undefined' && requestObject.alternateNumber != '') {
            if (typeof userInfo.alternateNumber == 'undefined' || userInfo.alternateNumber == '' || userInfo.alternateNumber == null) {
                requestObject.phoneNo = requestObject.alternateNumber
                if (await validateAlternateNo(requestObject)) {
                    personalInfo.alternateNumber = requestObject.alternateNumber
                } else {
                    responseObject.code = responseCode.DUPLICATE_ALT_MOBILE_NUMBER
                    return responseObject
                }
            }
        }
        if (typeof requestObject.mobile != 'undefined' && requestObject.mobile != '') {
            if (typeof userInfo.mobile == 'undefined' || userInfo.mobile == '' || userInfo.mobile == null || userInfo.isMobileVerified == 0) {
                requestObject.phoneNo = requestObject.mobile
                if (await validateAlternateNo(requestObject)) {
                    personalInfo.mobile = requestObject.mobile
                } else {
                    responseObject.code = responseCode.DUPLICATE_MOBILE_NUMBER
                    return responseObject
                }
            }
        }
        if (typeof requestObject.pan != 'undefined' && requestObject.pan != '') {
            if (typeof userBankInfo.pan == 'undefined' || userBankInfo.pan == '' || userBankInfo.pan == null) {
                bankingInfo.pan = requestObject.pan
            }
        }
        if (typeof requestObject.callFrom != 'undefined' && requestObject.callFrom != '') {
            if (typeof userInfo.callFrom == 'undefined' || userInfo.callFrom == '' || userInfo.callFrom == null) {
                personalInfo.callFrom = requestObject.callFrom
            }
        }
        if (typeof requestObject.callTo != 'undefined' && requestObject.callTo != '') {
            if (typeof userInfo.callTo == 'undefined' || userInfo.callTo == '' || userInfo.callTo == null) {
                personalInfo.callTo = requestObject.callTo
            }
        }
        if (typeof requestObject.address != 'undefined' && requestObject.address != '') {
            if (typeof userAddInfo.address == 'undefined' || userAddInfo.address == '' || userAddInfo.address == null) {
                addressInfo.address = requestObject.address
            }
        }
        if (typeof requestObject.city != 'undefined' && requestObject.city != '') {
            if (typeof userAddInfo.city == 'undefined' || userAddInfo.city == '' || userAddInfo.city == null) {
                addressInfo.city = requestObject.city
            }
        }
        if (typeof requestObject.country != 'undefined' && requestObject.country != '') {
            if (typeof userAddInfo.country == 'undefined' || userAddInfo.country == '' || userAddInfo.country == null) {
                addressInfo.country = requestObject.country
            }
        }
        if (typeof requestObject.pincode != 'undefined' && requestObject.pincode != '') {
            if (typeof userAddInfo.pincode == 'undefined' || userAddInfo.pincode == '' || userAddInfo.pincode == null || userAddInfo.pincode == 0) {
                addressInfo.pincode = requestObject.pincode
            }
        }
        if (typeof requestObject.stateId != 'undefined' && requestObject.stateId != '') {
            if (typeof userAddInfo.stateId == 'undefined' || userAddInfo.stateId == '' || userAddInfo.stateId == null || userAddInfo.stateId == 0) {
                addressInfo.stateId = requestObject.stateId
            }
        }

        const responseData = {
            profile: false,
            bank: false,
            address: false,
            user: false
        }

        if ('rakebackUser' in requestObject) {

            logger.info({
                rakebackUser: requestObject,
                message: '-----  updated rakeback user ----',
                methodName: 'updateUserProfile'
            });

            let networkUserInfo = { rakebackUser: requestObject.rakebackUser };
            await networkUsersDao.update({ userId: requestObject.userId }, networkUserInfo)
        }

        if (Object.keys(personalInfo).length != 0) {
            personalInfo.linuxModifiedOn = new Date().getTime() / 1000;
            await userProfileDao.update({ userId: requestObject.userId }, personalInfo)
            responseData.profile = true
        }

        if (Object.keys(userInfoUpdate).length != 0) {
            await userDao.update({ userId: requestObject.userId }, userInfoUpdate)
            responseData.user = true
        }
        if (Object.keys(bankingInfo).length != 0) {
            bankingInfo.userId = requestObject.userId
            const bankInfoUpdate = await util.post(constant.BANK_INFO, bankingInfo)
            if (bankInfoUpdate && bankInfoUpdate.code == responseCode.SUCCESS) {
                responseData.bank = true
            } else {
                return bankInfoUpdate
            }
        }
        if (Object.keys(addressInfo).length != 0) {
            addressInfo.userId = requestObject.userId;
            addressInfo.linuxModifiedOn = new Date().getTime() / 1000;
            await userAddressDao.updateOrCreate({ userId: requestObject.userId }, addressInfo);
            responseData.address = true
        }
        if (config.marketingAutomation == 2) {
            visitorQueue.push(JSON.stringify({ user_id: requestObject.userId }));
        }
        if (Object.keys(responseData).every(key => !responseData[key])) { // This returns true if every key is false
            responseObject.code = responseCode.DETAILS_SAVED_FAILURE;
            responseObject.data = responseData;
            return responseObject
        }

        responseObject.code = responseCode.SUCCESS;
        responseObject.data = responseData;
        responseObject.message = 'Details saved successfully.';
        return responseObject
    } catch (error) {
        throw error
    }
}

const validateAlternateNo = async ({ phoneNo, appName, isFreeRoll, userId, networkId = 0, isCheck = false }) => {
    try {
        let validUser = await validateUserDetails({
            user: phoneNo,
            appName,
            isFreeRoll,
            userId
        })

        if (!validUser) {
            return validUser
        }

        const query = {
            [Op.or]: [{
                mobile: phoneNo
            }, {
                alternateNumber: phoneNo
            }],
            networkId
        }
        const userProfile = await userProfileDao.findOne(query, ['userId', 'mobile', 'alternateNumber']) || {};
        console.log("userProfile", userProfile);

        if (isCheck) {

        }
        return !(Object.entries(userProfile).length != 0)
    } catch (error) {
        throw error
    }
}


const validateMobileNo = async ({ phoneNo, appName, isFreeRoll, userId, networkId, alternate }) => {
    try {
        let validUser = await validateUserDetails({
            user: phoneNo,
            appName,
            isFreeRoll,
            userId
        })

        if (!validUser) {
            return validUser
        }

        const query = {
            [Op.or]: [{
                mobile: phoneNo
            }, {
                alternateNumber: phoneNo
            }],
            networkId
        }

        const userProfile = await userProfileDao.findOne(query, ['userId', 'mobile', 'alternateNumber', 'isMobileVerified', 'isAltMobileVerified']) || {};
        console.log("userProfile", userProfile);

        if ((Object.entries(userProfile).length == 0)) {
            return true;
        }

        if (userProfile && userProfile.userId != userId) {
            return false;
        }

        if (alternate && phoneNo == userProfile.mobile) {
            return false;
        }

        if (!alternate && phoneNo == userProfile.alternateNumber) {
            return false;
        }

        return true;
    } catch (error) {
        throw error
    }
}

const validateEmail = async ({ email, userId, appName, isFreeRoll, networkId }) => {
    try {
        let validUser = await validateUserDetails({
            user: email,
            appName: appName,
            isFreeRoll: isFreeRoll,
            userId
        });

        if (!validUser) {
            return validUser
        }

        const query = {
            email: email,
            networkId: networkId
        }
        console.log("query :::1 ", query)
        const userProfile = await userDao.findOne(query, ['userId']) || {};
        console.log("userProfile ::: ", userProfile.length)
        return !(Object.entries(userProfile).length != 0) || (userProfile.userId == userId);
    } catch (error) {
        throw error
    }
}

const validateUserDetails = async ({ user, appName, isFreeRoll, userId }) => {
    try {

        if (appName == 'freerollUser' && !isFreeRoll) {
            let checkUser = await util.get(constant.API_CHECK_LIVE_USER, { user });
            if (checkUser && checkUser.code == 200) {
                let userData = checkUser.data || {};
                if (userData.isUserExists && userData.userId != userId) {
                    return false
                } else {
                    return true
                }
            } else {
                return true
            }
        } else {
            return true
        }
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'validateUserDetails',
            fileName: path.basename(__filename)
        });
        return false
    }
}

const sendMobileOtp = async ({ alternate = true, userId, mobile, source = '', resend = false, clientName, attemptLeft = -1, domainKey = 'igame.com' }) => {
    let response = util.responseFormat(responseCode.DUPLICATE_MOBILE_NUMBER_OTP);
    try {

        let query = {
            userId
        }

        alternate ? query.isAltMobileVerified = 0 : query.isMobileVerified = 0;
        console.log("query ::: ", query)
        let userProfileObj = await userProfileDao.findOne(query, ['alternateNumber', 'mobile', 'isMobileVerified', 'isAltMobileVerified', 'network_id'])
        let isValidMobile = await validateMobileNo({ phoneNo: mobile, userId, alternate, userId, networkId: (userProfileObj?.networkId || 0) })

        if (userProfileObj && isValidMobile) {
            let code = util.generateOtp();

            if (resend) {
                let { transactionToken, modified } = await rawQueriesDao.getTempMobileDetails(mobile, userId, alternate);
                if (transactionToken && transactionToken.length > 0 && (util.timeDiff(modified) < constant.RESEND_OTP_TIME)) {
                    code = transactionToken
                }
            }

            await rawQueriesDao.setTempMobileDetails({ mobile, source, verified: 0, code, userId, alternate })
            let params = {
                userId: parseInt(userId),
                devName: constant.IGAME,
                mobile,
                networkId: userProfileObj.network_id,
                templateData: {
                    code,
                    source: domainKey || constant.IGAME
                }
            }
            const respSMS = await util.sendOtpSms(params)
            // const respSMS = await util.post(constant.SEND_SMS,);

            logger.info({ result: respSMS, msg: 'Send sms result----------' });
            response.code = responseCode.SUCCESS;
        }
        response.data.otpExpireTime = constant.RESEND_OTP_TIME;
        response.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
        response.data.attemptLeft = attemptLeft;

        if (response.code == responseCode.SUCCESS) {
            response.message = "OTP has been sent to " + util.maskMobile(mobile);
        }
        if (attemptLeft == 0) {
            response.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
        }
        return response;
    } catch (error) {
        console.log("Error :", error.message)
        if (Number(error.message)) {
            response.data.attemptLeft = attemptLeft;
            response.code = parseInt(error.message);
            return response;
        }
        throw error;
    }
}

const verifyMobileOtp = async ({ userId, mobile, otp, source, alternate, changeStatus = true }) => {
    let response = util.responseFormat()
    try {
        let { transactionToken, verified, modified } = await rawQueriesDao.getTempMobileDetails(mobile, userId, alternate);

        if (typeof transactionToken == 'undefined') {
            response.code = responseCode.USER_NOT_FOUND
            return response
        }

        if (transactionToken != otp) {
            response.code = responseCode.INVALID_OTP
            return response

        }
        let diff = util.timeDiff(modified);
        if (diff > constant.RESEND_OTP_TIME) {
            response.code = responseCode.OTP_EXPIRED
            return response

        }
        let personalInfo = {}
        let dataToUpdate = {}
        if (!verified && changeStatus) {
            rawQueriesDao.setTempMobileDetails({ mobile, verified: 1, source, code: transactionToken, alternate });
            if (alternate) {
                personalInfo = {
                    alternateNumber: mobile,
                    isAltMobileVerified: 1
                }

                dataToUpdate = {
                    alternateMobile: mobile,
                    alternateMobileVerification: 1
                }
            } else {
                personalInfo = {
                    mobile: mobile,
                    isMobileVerified: 1
                }

                dataToUpdate = {
                    mobile: mobile,
                    verified: 1
                }
            }

            personalInfo.linuxModifiedOn = new Date().getTime() / 1000;

            await Promise.all([
                userProfileDao.update({ userId: userId }, personalInfo),
                mobileVerificationDao.update({ userId: userId }, dataToUpdate)
            ]);

        }
    } catch (error) {
        throw error;
    }
    return response
}

const sendEmailOtp = async ({ userId, email, source = '', resend = false, clientName, attemptLeft = -1, domainKey = 'igame.com' }) => {
    let response = util.responseFormat(responseCode.ALREADY_EMAIL_VERIFIED);
    try {
        let domain = email.split('@')[1].split('.')[0];
        let blocked_data = await gethashValueFromRedis(SYSTEM_PROPERTY_KEY, [SYSTEM_PROPERTIES.BLOCKED_DOMAIN]);

        if (blocked_data.code === 200 && blocked_data.data && blocked_data.data.blocked_domain) {
            let blocked_email_array = stringToArray(blocked_data.data.blocked_domain.toLowerCase());
            if (blocked_email_array.includes(domain.toLowerCase())) {
                response.code = responseCode.BLOCKED_EMAIL_DOMAINS
                response.message = responseMessage[responseCode.BLOCKED_EMAIL_DOMAINS];
                return response
            }
        }

        let query = {
            userId,
            isEmailVerified: 0
        }
        let userProfileObj = await userProfileDao.findOne(query, ['userId', 'isEmailVerified', 'networkId'])
        let isValidEmail = await validateEmail({ email: email, userId: userId, networkId: (userProfileObj?.networkId || 0) })


        if (userProfileObj && isValidEmail) {
            let code = util.generateOtp();
            if (resend) {
                let { transactionToken, modified } = await rawQueriesDao.getTempEmailDetails(email, userId);
                if (transactionToken && transactionToken.length > 0 && (util.timeDiff(modified) < constant.RESEND_OTP_TIME)) {
                    code = transactionToken
                }
            }

            await rawQueriesDao.setTempEmailDetails({ email, source, verified: 0, code, userId });
            const emailPayload = {
                userId,
                networkId: userProfileObj?.networkId?.toString(),
                devName: constant.OTP_EMAIL_USER_ACTIVATION,
                email,
                templateData: {
                    activationCode: String(code),
                },
            };
            const respEmail = await util.post(constant.SEND_EMAIL, emailPayload);
            logger.info({ result: respEmail, msg: 'Email send response--------------' });
            response.code = responseCode.SUCCESS;
        }
        response.data.otpExpireTime = constant.RESEND_OTP_TIME;
        response.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
        response.data.attemptLeft = attemptLeft;
        if (response.code == responseCode.SUCCESS) {
            response.message = "OTP has been sent to " + util.maskemail(email);
        }
        if (attemptLeft == 0) {
            response.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
        }
        return response;
    } catch (error) {
        console.log("Error :: ", error.message)
        if (Number(error.message)) {
            response.data.attemptLeft = attemptLeft;
            response.code = parseInt(error.message);
            return response;
        }
        throw error;
    }
}

const verifyEmailOtp = async ({ userId, email, code, source, changeStatus = true, }) => {

    let response = util.responseFormat()
    response.message = responseMessage[responseCode.OTP_VERIFIED_SUCCESSFULL]
    try {
        let { transactionToken, verified, modified } = await rawQueriesDao.getTempEmailDetails(email, userId);
        if (typeof transactionToken == 'undefined') {
            response.code = responseCode.USER_NOT_FOUND
            return response
        }

        if (transactionToken != code) {
            response.code = responseCode.INVALID_OTP
            return response
        }

        let diff = util.timeDiff(modified);
        if (diff > constant.RESEND_OTP_TIME) {
            response.code = responseCode.OTP_EXPIRED
            return response;
        }

        let personalInfo = {};
        if (!verified && changeStatus) {
            await rawQueriesDao.setTempEmailDetails({ email, verified: 1, source, code: transactionToken, userId });
            personalInfo.linuxModifiedOn = new Date().getTime() / 1000;
            personalInfo.isEmailVerified = 1;
            await Promise.all([
                userProfileDao.update({ userId: userId }, personalInfo),
                userDao.update({ userId: userId }, { email: email })
            ]);

        }
    } catch (error) {
        throw error;
    }
    return response
}

module.exports = {
    updateUserProfile,
    sendMobileOtp,
    verifyMobileOtp,
    sendEmailOtp,
    verifyEmailOtp,
    userProfileUpdate
};
