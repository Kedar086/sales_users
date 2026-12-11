'use strict';
const {
    userDao,
    userSourceDao,
    rawQueriesDao,
    userProfileDao,
    userAddressDao,
    utmParametersDao,
    userGeneralInfoDao,
    mobileVerificationDao,
    freerollUsersDao,
    networkUsersDao,
} = require('../dao-manager');
const config = require('../../../bin/config');
const checkEmailExistsServices = require('./check-email-exists-services');
const checkMobileExistsServices = require('./check-moblie-exists-services');
const utils = require('../../utils/utils');
const constant = require('../../utils/constants');
const seneca = require('../../utils/seneca');
const visitorQueue = require('../../utils/visitor-queue-rabbit');
const referFriendQueue = require('../../utils/refere-friend-queue-rabbit');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const redis = require('../../redis/redis-manager');
const Sequelize = require('../../utils/db-connection').cardPlayPool;
const Crypto = require('crypto');
const logger = require('../../utils/logger').logger;
const messagePublisher = require('../../utils/message_publisher');
const gethashValueFromRedis = require('../../utils/get-sys-props-from-redis');
const { generateTemporaryUsername } = require('../../user-account/services/user-name-change-services');
const rawQueriesDaoUserAccount = require("../../user-account/dao-manager/raw-queries-dao");


const path = require('path');
const {
    SEND_SMS,
    SEND_EMAIL,
    API_ADD_USER_BANKING_INFO,
    API_SET_INSTA_REDEEM_FLAG,
    API_USER_REGISTER,
    API_CREATE_USER_GAME_SETTING,
    SUSPECTED_USER_EMAIL,
    LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY,
    API_CREDIT_SIGNUP_BONUS,
    API_AVTAR_UPDATE
} = require('../../utils/constants');
const sequelize = require('sequelize');

module.exports = class SignupService {

    static async signup(parameters) {
        try {

            logger.info({ msg: " -> parameters", data: parameters });
            let response = utils.responseFormat();


            response = await this.validateDetails(parameters);
            if (response.code != responseCode.SUCCESS) {
                return response;
            }

            let t = await Sequelize.transaction();
            let options = { transaction: t };
            let checkDuplicateUser = {};
            let userId;
            try {

                let userAddress = await this.getAddress(parameters)
                parameters = { ...parameters, ...userAddress }
                if (!parameters.password.length) {
                    let tempPassword = utils.generatePassword();
                    parameters.password = Crypto.createHash('sha256').update(tempPassword).digest('hex');
                    parameters.hasTempPass = 1
                    response.data.tempOtp = parameters.activationCode = utils.random();
                }

                let sourceInfo = utils.filter(parameters, ['userId', 'country', 'city', 'state', 'clientName', 'source', 'utmSource', 'url1', 'url2', 'utmCampaign', 'utmContent', 'utmKeyword', 'utmMedium', 'appFlyerId', 'referralUrl', 'domainKey']);
                sourceInfo.name = sourceInfo.utmSource || sourceInfo.source;

                //get referral url from redis session
                let referralUrl = '';
                if (parameters.sessionId) {
                    let getData = await redis.getHashAll(parameters.sessionId);
                    logger.info({ msg: "getData", data: getData });
                    referralUrl = getData.ref || '';
                }
                logger.info({ msg: "referralUrl", data: referralUrl });
                sourceInfo.referralUrl = referralUrl;
                if (parameters && parameters.referCode && parameters.referCode != '') {
                    sourceInfo.name = 'RAF';
                }
                if (sourceInfo && sourceInfo.appFlyerId) {
                    sourceInfo.registerFlyerId = sourceInfo.appFlyerId
                }
                delete sourceInfo.source;

                let userInsert = utils.filter(parameters, ['userId', 'userName', 'password', 'email', 'ipAddress', 'referredBy', 'activationCode', 'deviceId'])
                parameters.source = sourceInfo.name || '';
                userInsert.userName = parameters.userName ? parameters.userName : await generateTemporaryUsername(parameters.mobile);
                userInsert.screenName = userInsert.userName;
                parameters.userName = userInsert.userName;

                checkDuplicateUser = await this.checkDuplicateUser(parameters);

                logger.info({ msg: " -> checkDuplicateUser", data: checkDuplicateUser });

                if (!checkDuplicateUser.allowRegister) {
                    await t.commit();
                    logger.info({ msg: "maximum limit reached", data: parameters });
                    response.code = responseCode.MAX_USER_REGISTER_EXCEED;
                    return response;
                }

                if (checkDuplicateUser.specialTag && checkDuplicateUser.specialTag != undefined) {
                    sourceInfo.specialTag = checkDuplicateUser.specialTag;
                    parameters.specialTag = checkDuplicateUser.specialTag;
                }

                let result = await userDao.insert(userInsert, options);
                userId = result.userId;
                response.data.userId = parameters.userId = sourceInfo.userId = userId;
                response.data.userName = userInsert.userName;
                sourceInfo.sessionId = parameters.transactionId || '';

                if (checkDuplicateUser.isDuplicate) {
                    messagePublisher.publish('USER_BLOCK_UNBLOCK', { userId, status: 'block' });
                }

                let profileInfo = utils.filter(parameters, ['userId', 'mobile', 'networkId']);
                let utmInfo = utils.filter(parameters, ['userId', 'utmMatchtype', 'utmDevice', 'utmAdgroup', 'utmCreative', 'utmPlacement', 'utmAdposition', 'signupCode']);

                let mobileVerfied = 0
                if (parameters.mobile && parameters.mobile.length) {
                    mobileVerfied = 1
                    profileInfo.isMobileVerified = 1;
                }

                profileInfo.networkId = parameters.networkId;
                profileInfo.gender = '';
                profileInfo.linuxModifiedOn = new Date().getTime() / 1000;

                if (parameters && parameters.passportNumber && parameters.appName == 'dptUser') {
                    let userPassport = await userProfileDao.findOne({ passport: parameters.passportNumber });
                    if (userPassport) {
                        t.rollback();
                        return utils.response(responseCode.DUPLICATE_PASSPORT, {});
                    }
                    profileInfo.passport = parameters.passportNumber
                    profileInfo.isEmailVerified = 1;
                }

                await Promise.all([
                    userProfileDao.insert(profileInfo, options),
                    userGeneralInfoDao.insert({ userId }, options),
                    userSourceDao.insert(sourceInfo, options),
                    userAddressDao.insert({ userId }, options),
                    rawQueriesDao.insertIntoUserAccount({ userId }, options),
                    mobileVerificationDao.insert({ userId, verified: mobileVerfied, mobile: profileInfo.mobile, created: new Date() }, options), //Add user mobile to mobile verification table
                    utmParametersDao.insert(utmInfo, options), //utm parameter
                    rawQueriesDao.insertUserSourceDetail(parameters, options),
                ]);
                console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
                if (parameters.appName == 'dptUser' && parameters.source == 'deltin_panel_direct_entry') {
                    let emailData = {
                        email: parameters.email,
                        devName: constant.DPT_NRI_REGISTER_TEMPLATE_NAME,
                        templateData: {
                            LINK: constant.DELTIN_APP_URL,
                        },
                    }
                    await utils.post(constant.SEND_EMAIL, emailData);
                    logger.info(emailData);
                }

                if (parameters.networkId && parameters.networkId > 0) {
                    let dataToInsert = {
                        userId: parameters.userId,
                        networkId: parameters.networkId,
                        refUserId: parameters.refUserId,
                        refUserName: parameters.refUserName,
                        rakebackUser: parameters.rakebackUser || 0,
                        linuxAddedOn: new Date().getTime() / 1000,
                        linuxModifiedOn: new Date().getTime() / 1000
                    }
                    await networkUsersDao.insert(dataToInsert, options)
                }
                //}
                await t.commit();
            } catch (error) {
                t.rollback();
                throw error;
            }

            // when user is created then  a signupcall and sendRegistrationEvent is required for each user
            if (parameters.appName != 'networkUser') {    // if user is network user then entry should not be made into webengage
                Promise.all([
                    this.addSignupCall(parameters, checkDuplicateUser.isDuplicate),
                    this.sendRegistrationEvent(parameters),
                ]);

                // assigning signup bonus only in case when appName is not networkUser
   
                if (!checkDuplicateUser.isDuplicate) {
                    utils.post(API_SET_INSTA_REDEEM_FLAG, { userId: parameters.userId, isInstaRedeem: 1 })

                
                } else {
                    utils.post(API_SET_INSTA_REDEEM_FLAG, { userId: userId, isInstaRedeem: 0 })
                }
            }

            // add default avtar image corresponding to userId
            response.data.avtarId = parameters.avtarId;
            Promise.all([
                utils.post(API_ADD_USER_BANKING_INFO, { userId: parameters.userId }),
                utils.get(API_CREATE_USER_GAME_SETTING, { userId: parameters.userId, avtarId: parameters.avtarId }), //Code to enter ng-imp-info
            ]);

            this.sendDataToSeneca({ userId: userId, specialTag: checkDuplicateUser.specialTag });
            return response;

        } catch (error) {
            //since we are throwing error message if any error found we will return failed to register
            throw error;
        }
    }

    static async validateSignupReferCode(requestObject) {
        let responseObject = utils.responseFormat()
        try {
            const code = requestObject.code;

            let response = {
                bonusCodeType: 'INVALID'
            }


            let bonus = await utils.get(constant.API_SIGNUP_CODE_VALIDATE, { signupCode: code }, true)
            logger.info({
                url: constant.API_SIGNUP_CODE_VALIDATE,
                bonus,
                msg: 'bonus validate code response'
            })

            if (bonus.code == responseCode.SUCCESS) {
                response.bonusCodeType = 'SIGNUP_CODE'
                responseObject.data = response
                return responseObject;
            }

            let headers = {
                Accesskey: config.serverAuth.accessKey,
                'Content-Type': 'application/json'
            }

            let referCode = await utils.get(constant.JAVA_RAF_URL, { referralCode: code }, false, headers)

            logger.info({
                url: constant.JAVA_RAF_URL,
                referCode,
                msg: 'JAVA refer API response'
            })

            if (referCode.data != -1) {
                response.bonusCodeType = 'REFERRAL_CODE'
                responseObject.data = response
            } else {
                responseObject = utils.response(responseCode.INVALID_CODE, response)
            }
        } catch (error) {
            responseObject = utils.response(responseCode.SOME_INTERNAL_ERROR)
            logger.info({
                error,
                methodName: 'validateSignupReferCode '
            })
        }
        return responseObject;
    }

    static async validateDetails({ isFreeRoll = false, appName, email, userName, networkId,
        mobile = '', otp, source, signupCode, attemptLeft = -1 }) {
        let response = utils.responseFormat();
        try {
            if (appName != 'networkUser') {
                if (email.length && appName == 'dptUser') {
                    await this.verifyEmailOtp({ source, email, otp });
                } else {
                    await this.verifyOtp({ source, mobile, otp });
                }
            }

            if (email.length) {
                response = await checkEmailExistsServices({ email });
                if (response.data.status) {
                    throw new Error(responseCode.DUPLICATE_EMAIL);
                }
            }

            if (userName.length) {
                const userNameExist = await rawQueriesDaoUserAccount.newUsernameExistCheck(userName,networkId);
                if (userNameExist) {
                    throw new Error(responseCode.USERNAME_ALREADY_EXIST);
                }
            }

            if (mobile.length) {
                await this.validateMobile({ mobile, networkId });
            }
            return response;
        } catch (error) {

            if (Number(error.message)) {
                response.code = parseInt(error.message);
                response.message = responseMessage[response.code];
                response.data.attemptLeft = attemptLeft;
                response.message += attemptLeft + responseMessage[responseCode.ATTEMPT_REMAIING]
                return response;
            }
            throw error;
        }
    }

    static async validateMobile({ mobile, networkId }) {
        try {
            let response = await checkMobileExistsServices({ mobile, networkId });         // todo update
            delete response.data['status']
            if (response.data.status) {
                throw new Error(responseCode.DUPLICATE_MOBILE_NUMBER);
            }

        } catch (error) {
            throw error;
        }
    }

    static async addSignupCall({ userId, appName, source, mobile }, isDuplicateUser) {
        try {
            // if user belongs to below loanding page then return
            if (['freerollUser', 'pokerfreeroll', 'networkUser'].includes(appName)) {
                return;
            }

            if (isDuplicateUser) {
                logger.info({
                    methodName: 'addSignupCall',
                    info: 'Found Duplicate User ' + userId,
                    fileName: path.basename(__filename)
                });
                return;
            }

            if (config.testMobileUsers.includes(mobile)) {
                logger.info({
                    methodName: 'addSignupCall',
                    info: 'Found Test Mobile User ' + mobile,
                    fileName: path.basename(__filename)
                });
                return;
            }
            // check for landing page for which sign up call is not required
            let landingPageExcludeList = await redis.get(LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY);
            if (!landingPageExcludeList) {
                landingPageExcludeList = await rawQueriesDao.getWebsiteConfig(LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY);
            }

            if (!landingPageExcludeList) {
                return;
            }
            landingPageExcludeList = JSON.parse(landingPageExcludeList);

            if (landingPageExcludeList.includes(source)) {
                return;
            }

            let key = "SIGNUP_CAMPAIGN_ID";
            let campaignId = await redis.get(key);

            if (!campaignId) {
                campaignId = await rawQueriesDao.getWebsiteConfig(key)
            }
            // get the  all agentId which is required for user calling if 
            // exists in redis then ok otherwise check in database
            let agentId = 0;
            key = 'signupCalling_agent';
            let agentList = await redis.get(key);

            if (!agentList) {
                agentList = await rawQueriesDao.getWebsiteConfig(key)
            }

            if (!agentList) {
                return;
            }

            agentList = JSON.parse(agentList);
            logger.info({
                methodName: 'addSignupCall',
                info: 'agentList ' + JSON.stringify(agentList),
                fileName: path.basename(__filename)
            });

            // push all agent id to redis 
            let activeAgent = [];
            for (let i = 0; i < agentList.length; i++) {
                if (await redis.get(`agent_login_${agentList[i]}`)) {
                    activeAgent.push(agentList[i]);
                }
            }
            logger.info({
                methodName: 'addSignupCall',
                info: 'activeAgent ' + JSON.stringify(activeAgent),
                fileName: path.basename(__filename)
            });
            // if active Agent is only 1 then  assign call to same particular agent
            if (activeAgent.length == 1) {
                agentId = activeAgent[0];
            } else if (activeAgent.length > 1) {
                agentId = await rawQueriesDao.getAvailableAgent({ campaignId, activeAgent });
            }
            logger.info({
                methodName: 'addSignupCall',
                info: 'agentId: ' + agentId + ' ,campaignId: ' + campaignId + ' ,userId: ' + userId,
                fileName: path.basename(__filename)
            });
            //  assign  the call to particular agent on the basis of their call assigned history
            agentId = parseInt(agentId);
            await rawQueriesDao.assignAgentToUser({ campaignId, userId, agentId })

            // let headers = {
            //     "content-type": "application/json",
            //     "Accept": "application/json",
            //     "app-key" : config.POKER_KEY_KYC
            // }

            /* Ameyo Push signup Campaign start*/
            // const signupCallData = await utils.postCommonGateway(API_SIGNUP_CALL,
            //     {userId}, false,headers);

            // logger.info({
            //     methodName: 'addSignupCall',
            //     info: 'signup call added: ' + JSON.stringify(signupCallData.data),
            //     fileName: path.basename(__filename)
            // });
            /* Ameyo Push Signup campaign ends*/

        } catch (error) {
            logger.error({
                err: error,
                methodName: 'checkDuplicateUser',
                fileName: path.basename(__filename)
            });

        }
    }

    static async sendRegistrationEvent(data) {
        try {
            let data1 = { ...data };

            delete data1.password
            delete data1.email
            delete data1.mobile
            delete data1.otp
            if (!data1.userId) {
                return;
            }

            if (config.rabbitmqStatus == 1) {

                messagePublisher.publish('registration', data1);
                if (config.marketingAutomation == 2) {
                    visitorQueue.push(JSON.stringify({ user_id: data1.userId, apiMethod: constant.POST_METHOD }));
                }

                if (data1 && data1.referCode != '') {
                    let referFriendEvent = {
                        event: 'signup',
                        userId: Number(data1.userId),
                        referralCode: String(data1.referCode),
                    };

                    referFriendQueue.push(JSON.stringify(referFriendEvent));
                }
            }

        } catch (error) {
            throw error;
        }
    }

    static async sendOtp({ mobile, source, resend = false, signupCode = '', otp, clientName,
        deviceId = '', attemptLeft = -1, domainKey = 'igame.com' }) {
        let response = utils.responseFormat();
        try {
            if (deviceId != '') {
                await this.validateDevice({ deviceId });
            }

            await this.validateMobile({ mobile });

            let code = utils.generateOtp();


            if (resend) {
                let { transactionToken, modified } = await rawQueriesDao.getTempMobileDetails(mobile);


                if (transactionToken && transactionToken.length > 0 && (utils.timeDiff(modified) < constant.RESEND_OTP_TIME)) {
                    code = transactionToken
                }

            }
            await rawQueriesDao.setTempMobileDetails({ mobile, source, verified: 0, code })
            if (!otp) {
                const respSMS = await utils.post(SEND_SMS, {
                    userId: 0,
                    devName: constant.IGAME,
                    mobile,
                    templateData: {
                        code,
                        source: domainKey || constant.IGAME
                    }
                });

            }

            response.data.otpExpireTime = constant.RESEND_OTP_TIME;
            responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
            response.data.attemptLeft = attemptLeft;
            response.message = "OTP has been sent to " + utils.maskMobile(mobile);
            // response.message = `OTP has been sent to <br><b>${utils.maskMobile(mobile)}</b>`;
            if (attemptLeft == 0) {
                response.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
            }
            return response;
        } catch (error) {
            if (Number(error.message)) {
                response.data.attemptLeft = attemptLeft;
                response.code = parseInt(error.message);
                return response;
            }
            throw error;
        }
    }

    static async verifyOtp({ mobile, otp, source, changeStatus = true, attemptLeft }) {
        try {
            let { transactionToken, verified, modified } = await rawQueriesDao.getTempMobileDetails(mobile);

            if (typeof transactionToken == 'undefined') {
                throw new Error(responseCode.USER_NOT_FOUND);
            }

            if (transactionToken != otp) {
                throw new Error(responseCode.INVALID_OTP);
            }
            let diff = utils.timeDiff(modified);
            // if (diff > constant.RESEND_OTP_TIME) {
            //     throw new Error(responseCode.OTP_EXPIRED);
            // }

            if (!verified && changeStatus) {
                rawQueriesDao.setTempMobileDetails({ mobile, verified: 1, source, code: transactionToken })
            }
        } catch (error) {
            throw error;
        }
    }

    static async checkDuplicateUser({ password, ipAddress, deviceId, source, clientName, mobile }) {
        try {
            // let {password, ipAddress, deviceId, source, userName, mobile} = await rawQueriesDao.getUserDataForDuplicate({userId});         
            let isDuplicate = false;
            let allowRegister = true;

            if ((ipAddress == '' || ipAddress == null) && (deviceId == '' || deviceId == null)) {
                return { isDuplicate, allowRegister };
            }

            let bypassRestriction = await gethashValueFromRedis(constant.SYSTEM_PROPERTY_KEY, [constant.SYSTEM_PROPERTIES.BYPASSED_MOBILES_FROM_RESTRICTION, constant.SYSTEM_PROPERTIES.BYPASSED_IPS_FROM_RESTRICTION, constant.SYSTEM_PROPERTIES.BYPASSED_SOURCE_FROM_RESTRICTION]);
            logger.info(bypassRestriction, '-> bypassRestriction');
            if (bypassRestriction.code == responseCode.SUCCESS && bypassRestriction.data) {
                if ((bypassRestriction.data.bypassedMobilesFromRegRestriction && bypassRestriction.data.bypassedMobilesFromRegRestriction.includes(mobile))
                    || (bypassRestriction.data.bypassedIpsFromRestriction && bypassRestriction.data.bypassedIpsFromRestriction.includes(ipAddress))
                    || (bypassRestriction.data.bypassedSourceFromRestriction && bypassRestriction.data.bypassedSourceFromRestriction.includes(source) && source !== '')) {
                    return { isDuplicate, allowRegister }
                }
            }

            let userByDeviceId = false;
            let userByPassword = await rawQueriesDao.getUserDuplicateData({ password });
            let userByIp = ipAddress ? await rawQueriesDao.getUserDuplicateData({ ipAddress }) : false;

            logger.info({
                userByPassword,
                userByIp,
                msg: 'duplicate data'
            })

            let specialTag = '';

            //if(clientName && config.deviceIdSupportedClients.includes(clientName)) {
            if (deviceId && clientName && (config.deviceIdSupportedClients.includes(clientName) ||
                config.deviceIdSupportedBrowser.includes(clientName))) {
                userByDeviceId = await rawQueriesDao.getUserDuplicateData({ deviceId });
                logger.info(userByDeviceId, ' -> userByDeviceId');
            }
            if ((userByDeviceId && userByDeviceId.length >= constant.MAX_SIGNUP_ALLOWED)
                || (userByIp && userByIp.length >= constant.MAX_SIGNUP_ALLOWED)
                || (userByPassword && userByPassword.length >= constant.MAX_SIGNUP_ALLOWED)) {
                isDuplicate = true;
                allowRegister = false;
            }
            else if ((userByDeviceId && userByDeviceId.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR && userByDeviceId.length < constant.MAX_SIGNUP_ALLOWED)) {
                isDuplicate = true;
                specialTag = 'DUPLICATE_DEVICE';
            }
            else if ((userByIp && userByIp.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR && userByIp.length < constant.MAX_SIGNUP_ALLOWED)) {
                isDuplicate = true;
                specialTag = 'DUPLICATE_IP';
            }
            else if ((userByPassword && userByPassword.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR && userByPassword.length < constant.MAX_SIGNUP_ALLOWED)) {
                isDuplicate = true;
                specialTag = 'DUPLICATE_PASSWORD';
            }

            return { isDuplicate, allowRegister, userByDeviceId, userByIp, userByPassword, specialTag };
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'checkDuplicateUser',
                fileName: path.basename(__filename)
            });
        }
    }

    static async sendDuplicateUserAlertMail({ userId, userName, mobile, userByDeviceId, userByIp, userByPassword }) {
        let mssg;
        mssg =
            "Username :-" +
            userName +
            " Suspected for account duplicate (mobile - " +
            mobile +
            ")<br/><br/>";
        if (userByIp.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
            mssg +=
                "<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same IP</th><th>mobile</th></tr>";
            for (let i = 1, len = userByIp.length + 1; i < len; i++) {
                let currentUser = userByIp[i - 1];
                if (userId != currentUser.userId) {
                    mssg +=
                        "<tr><td>" +
                        i +
                        "</td><td>" +
                        currentUser.userName +
                        "</td><td>" +
                        currentUser.mobile +
                        "</td></tr>";
                }
            }

            mssg += "</table>";
        }
        mssg += "<div><br/></div>";

        if (userByPassword.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
            mssg +=
                "<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same PASSWORD</th><th>mobile</th></tr>";
            for (let i = 1, len = userByPassword.length + 1; i < len; i++) {
                let currentUser = userByPassword[i - 1];
                if (userId != currentUser.userId) {
                    mssg +=
                        "<tr><td>" +
                        i +
                        "</td><td>" +
                        currentUser.userName +
                        "</td><td>" +
                        currentUser.mobile +
                        "</td></tr>";
                }
            }
            mssg += "</table>";
        }

        if (userByDeviceId.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
            mssg +=
                "<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same DEVICE ID</th><th>mobile</th></tr>";
            for (let i = 1, len = userByDeviceId.length + 1; i < len; i++) {
                let currentUser = userByDeviceId[i - 1];
                if (userId != currentUser.userId) {
                    mssg +=
                        "<tr><td>" +
                        i +
                        "</td><td>" +
                        currentUser.userName +
                        "</td><td>" +
                        currentUser.mobile +
                        "</td></tr>";
                }
            }
            mssg += "</table>";
        }

        utils.post(SEND_EMAIL, {
            email: config.paymentAdminEmail,
            devName: SUSPECTED_USER_EMAIL,
            templateData: {
                content: mssg,
            },
        });
    }

    static async getAddress({ ip }) {
        try {
            let addressObj = await utils.get(constant.GET_ADDRESS, {
                ip: ip
            });

            if (addressObj.code == responseCode.SUCCESS) {
                return addressObj.data
            }

            return {}

        } catch (error) {
            logger.error({
                err: error,
                stack: error.stack,
                methodName: 'checkIpBlock',
                fileName: path.basename(__filename)
            });
            return {}
        }
    }

    static async sendEmailOtp({ email, source, resend = false, signupCode = '', otp, deviceId = '' }) {
        let response = utils.responseFormat();
        try {
            if (deviceId != '') {
                await this.validateDevice({ deviceId });
            }

            await this.validateEmail({ email });

            let code = utils.generateOtp();

            if (resend) {
                let { transactionToken, modified } = await rawQueriesDao.getTempEmailDetails(email);


                if (transactionToken && transactionToken.length > 0 && (utils.timeDiff(modified) < constant.RESEND_OTP_TIME)) {
                    code = transactionToken
                }

            }
            await rawQueriesDao.setTempEmailDetails({ email, source, verified: 0, code })

            if (!otp) {
                utils.post(SEND_EMAIL, {
                    userId: 0,
                    devName: constant.OTP_EMAIL_USER_ACTIVATION,
                    email,
                    templateData: {
                        activationCode: code
                    }
                })
            }

            response.message = "OTP has been sent to " + utils.maskemail(email);
            return response;
        } catch (error) {
            logger.info({ msg: "error::::::::", data: error });
            if (Number(error.message)) {
                response.code = parseInt(error.message);;
                return response;
            }
            throw error;
        }
    }

    static async validateEmail({ email }) {
        try {
            let response = await checkEmailExistsServices({ email });
            if (response.data.status) {
                throw new Error(responseCode.DUPLICATE_EMAIL);
            }

        } catch (error) {
            throw error;
        }
    }

    static async verifyEmailOtp({ email, otp, source, changeStatus = true }) {
        try {
            let { transactionToken, verified, modified } = await rawQueriesDao.getTempEmailDetails(email);

            if (typeof transactionToken == 'undefined') {
                throw new Error(responseCode.USER_NOT_FOUND);
            }

            if (transactionToken != otp) {
                throw new Error(responseCode.INVALID_OTP);
            }
            let diff = utils.timeDiff(modified);
            if (diff > constant.RESEND_OTP_TIME) {
                throw new Error(responseCode.OTP_EXPIRED);
            }

            if (!verified && changeStatus) {
                rawQueriesDao.setTempEmailDetails({ email, verified: 1, source, code: transactionToken })
            }
        } catch (error) {
            throw error;
        }
    }

    static async validateDevice({ deviceId }) {
        try {
            let params = {
                query: {
                    deviceId
                },
                attributes: ['userId']
            }
            let response = await userDao.find(params);

            if (response.length > config.MAX_USER_REGISTER) {
                throw new Error(responseCode.MAX_USER_ALLOWED);
            }

            return

        } catch (error) {
            throw error;
        }
    }

    static async sendDataToSeneca(data) {
        let response = utils.responseFormat();
        try {
            await messagePublisher.publish('user sign up', data);
        } catch (error) {
            logger.error({
                methodName: "sendDataToSeneca",
                err: error,
                stack: error.stack,
                fileName: path.basename(__filename),
            });
        }
        return response;
    }

    static async signUpBonusMessage(signUpBonus) {
        let message = `Welcome to igame.com`;
        if (signUpBonus.code == 200) {
            if (
                signUpBonus.data.freeroll != 0 ||
                signUpBonus.data.ibAmt != 0 ||
                signUpBonus.data.payoffBonusAmt != 0 ||
                signUpBonus.data.tbAmt != 0 ||
                signUpBonus.data.ticketData != 0
            )
                message = message + ` Your account has been credited with `;
            if (signUpBonus.data.freeroll != 0) {
                message =
                    message + ` ${signUpBonus.data.freeroll} freeroll chips `;
            }

            if (signUpBonus.data.ibAmt != 0) {
                message = message + `+ ${signUpBonus.data.ibAmt} Instant Bonus `;
            }
            if (signUpBonus.data.payoffBonusAmt != 0) {
                message =
                    message + `+ ${signUpBonus.data.payoffBonusAmt} Booster Bonus `;
            }
            if (signUpBonus.data.tbAmt != 0) {
                message = message + `+ ${signUpBonus.data.tbAmt} Tourney Bonus `;
            }
            if (signUpBonus.data.crownAmt != 0) {
                message = message + `+ ${signUpBonus.data.crownAmt} Crowns `;
            }
            if (signUpBonus.data.ticketData != "") {
                let ticketData = JSON.parse(signUpBonus.data.ticketData);
                for (let index = 0; index < ticketData.length; index++) {
                    let ticket = ticketData[index];
                    message =
                        message + `+ ${ticket.count} ${ticket.ticketName} Ticket`;
                }
            }
        }
        message += ".";
        return message;
    }
};

if (require.main === module) {
    (function () {
        logger.info({ msg: "seneca::::::::", data: seneca });
        seneca.push({ userId: 2429577 }, 'registration')
    })()
}