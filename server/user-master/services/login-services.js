'use strict';
const {
    userDao,
    freerollUsersDao,
    userLoginHistoryMongoDao,
    userProfileDao,
    rawQueriesDao,
    userAutoLoginHistoryDao,
} = require('../dao-manager');
const config = require('../../../bin/config');
const utils = require('../../utils/utils');
const seneca = require('../../utils/seneca');
const visitorQueue = require('../../utils/visitor-queue-rabbit');
const responseCode = require('../../utils/response-code');
const redis = require('../../redis/redis-manager');
const tokenManager = require('../../redis/token-manager');
const moment = require('moment');
const modules = require('./modules');
const constant = require('../../utils/constants');
const logger = require('../../utils/logger').logger;
const path = require("path");
const responseMessage = require('../../utils/response-message');
const messagePublisher = require('../../utils/message_publisher');
const registrationServices = require('../services/registration-services')
const UserUpdate = require('./user-services')
const forgotPasswordServices = require('../services/forgot-password-service');
const { deviceMasterDao, ipMasterDao, deviceUserMappingDao } = require('../dao-manager');
const UserAccountActionServices = require('./user-account-action-service');
const communication = require("../../utils/communication");
const { setUserSettingsForCard } = require('../../user-account/dao-manager/raw-queries-dao');
//{0}user/loginSource?userid={1}&clientname={2}&deviceid={3}&token={4}&pushwooshid={5}&device_name={6}&os_version={7}&os={8}&app_version={9}
module.exports = class LoginServices {

    static async generateToken({
        userId,
        clientName,
        userName,
        deviceId,
        ip,
        nid,
        gender,
        isMobileVerified,
        sessionId,
        depAmt,
        userAddress,
        isAdmin
    }) {
        try {

            let token = '';

            if(clientName == 'web_mobile' || clientName == "web_desktop"){
                const tokenAuthPrefix = config.session.tokenAuthPrefix;
                let redisKey = tokenAuthPrefix + userId;
                let key = 'token';
                token = await redis.getHash(redisKey, key);
                // await redis.deleteHash(redisKey);
                let userData = await redis.getHashAll(redisKey);
                // await redis.delete(redisKey);
            }            
            
            if(!(token && token.length > 10)){
                let tokenValue = await tokenManager.setToken({
                    userId,
                    clientName,
                    userName,
                    deviceId,
                    ip,
                    networkId : nid,
                    gender,
                    isMobileVerified,
                    sessionId,
                    depAmt,    
                    userAddress,
                    isAdmin
                });
                token = tokenValue.token;
            }

 
            // await userDao.update({
            //     userId
            // }, {
            //     lastLogin: utils.mysqlDate()
            // });
            return token;

        } catch (error) {
            throw error;
        }
    }

    static async updateFailedAttempt(userId, attempt, code) {
        try {
            let allowedAttempt = config.allowedAttempt;
            let datatoUpdate = {};
            datatoUpdate.attempt = attempt;

            if (code == 200) {
                datatoUpdate.lastLogin = utils.mysqlDate();
            }
            else if (attempt <= allowedAttempt['LOGIN_PASSWORD_DETECT']) {
                datatoUpdate.lastFailedAttempt = utils.mysqlDate()
            }
            await userDao.update({
                userId
            }, datatoUpdate);

        } catch (error) {
            throw error;
        }
    }

    static async callRefreshNotification(userId) {
        try {
            await utils.get(constant.NOTIFICATION_COUNT, {
                userId: parseInt(userId),
            });

        } catch (error) {
            logger.error({
                err : error,
                stack : error.stack,
                methodName: 'callRefreshNotification',
                fileName: path.basename(__filename)
            })
        }
        return
    }


    static async sendLoginEvent(totalApprovedTxn,data) {
        try {

           // let totalApprovedTxn = await rawQueriesDao.getNumberOfApprovedTransactionsForUser(data.userId);
            if (totalApprovedTxn && totalApprovedTxn.length > 0) {
                totalApprovedTxn = totalApprovedTxn[0].total_purchase_count;
                if (totalApprovedTxn && totalApprovedTxn > 0) {
                    data.isND = false
                } else {
                    data.isND = true
                }
            } else {
                data.isND = true
            }
            let dataToSend = {
                ...data
            }

            delete dataToSend.password

            messagePublisher.publish('login',dataToSend);

            if (config.marketingAutomation == 2) {
                visitorQueue.push(JSON.stringify({
                    user_id: dataToSend.userId
                }));
            }

        } catch (error) {
            logger.error({
                error,
                stack: error.stack,
                methodName: 'sendLoginEvent',
                fileName: path.basename(__filename)
            })
        }
    }

    static async insertLoginHistory({
        userId,
        userName,
        ip,
        userAddress,
        userAgent,
        clientName,
        deviceId,
        deviceName,
        osVersion,
        appVersion,
        nid
    }) {
        try {

            userLoginHistoryMongoDao.insert({
                ip: ip,
                ua: userAgent,
                uid: userId,
                un: userName,
                nid:parseInt(nid,10) || 0,
                login: new Date(),
                addr: userAddress,
                cn: clientName,
                dId: deviceId,
                dN: deviceName,
                ov: osVersion,
                av: appVersion
            })
        } catch (error) {
            logger.error({
                error,
                methodName: 'insertLoginHistory',
                fileName: path.basename(__filename)
            })
        }
        return
    }

    static async mapDeviceUser(deviceId, userId) {
        try {
            let [deviceUserDetails] = await deviceUserMappingDao.find({ deviceId, userId });
            if (!deviceUserDetails)
                await deviceUserMappingDao.insert({ deviceId, userId });
        } catch (error) {
            logger.error({
                error,
                methodName: 'mapDeviceUser',
                fileName: path.basename(__filename)
            });
        }
    }

    static async getBlockStatusFromRedis(deviceId = '', ip = '') {
        try {
            logger.info({deviceId, ip}, '-> getBlockStatusFromRedis parameters');
            let isDeviceIdLoginBlocked = false;
            let isIpLoginBlocked = false;
            let blockDeviceIdStatus = await redis.getHash('deviceIdLoginStatus', deviceId);
            let blockIpStatus = await redis.getHash('ipLoginStatus', ip);
        
            if (!blockDeviceIdStatus) {
                let [blockSettings] = await deviceMasterDao.find({ deviceId });
                if (blockSettings) {
                    isDeviceIdLoginBlocked = blockSettings.loginStatus == 'BLOCKED';
                    redis.setHash('deviceIdLoginStatus', [deviceId, blockSettings.loginStatus]);
                }
            } else {
                isDeviceIdLoginBlocked = blockDeviceIdStatus && blockDeviceIdStatus == 'BLOCKED';
            }

            if (!blockIpStatus) {
                let [blockSettings] = await ipMasterDao.find({ ip });
                if (blockSettings) {
                    isIpLoginBlocked = blockSettings.loginStatus == 'BLOCKED';
                    redis.setHash('ipLoginStatus', [ip, blockSettings.loginStatus]);
                }
            } else {
                isIpLoginBlocked = blockIpStatus && blockIpStatus == 'BLOCKED';
            }
            logger.info({isDeviceIdLoginBlocked, isIpLoginBlocked}, '-> getBlockStatusFromRedis');
            return { isDeviceIdLoginBlocked, isIpLoginBlocked };
        } catch (error) {
            logger.error({
                error,
                methodName: 'getBlockStatusFromRedis',
                fileName: path.basename(__filename)
            });
        }
    }

    static async checkDeviceDetailsExistAndInsert(data) {
        try {
            logger.info({data}, '-> checkDeviceDetailsExistAndInsert parameters');
            let ipMaster = await ipMasterDao.findOne({ ip: data.ip });
            let deviceMaster = await deviceMasterDao.findOne({ deviceId: data.deviceId });

            if (!ipMaster && data.ip) {
                await ipMasterDao.insert({
                    ip: data.ip,
                    clientName: data.clientName,
                    loginStatus: 'UNBLOCKED',
                    purchaseStatus: 'UNBLOCKED',
                    redeemStatus: 'UNBLOCKED',
                    gamePlayStatus: 'UNBLOCKED'
                });
            }

            if (!deviceMaster && data.deviceId) {
                await deviceMasterDao.insert({
                    deviceId: data.deviceId,
                    clientName: data.clientName,
                    loginStatus: 'UNBLOCKED',
                    purchaseStatus: 'UNBLOCKED',
                    redeemStatus: 'UNBLOCKED',
                    gamePlayStatus: 'UNBLOCKED'                    
                });
            }
        } catch (error) {
            logger.error({
                error,
                methodName: 'checkDeviceDetailsExistAndInsert',
                fileName: path.basename(__filename)
            });
        }
    }

    static async xamrinClientCheck(clientName,userId){
        let response = utils.responseFormat()
        try {
            if (clientName == 'monopoker-cash' || clientName == 'monopoker-cash-phone'){
                let userSegment = await utils.get(constant.USER_SEGEMENT_API,{userId});
                logger.info(userSegment);
                userSegment = userSegment.data.userSegments;                
                let contains = false;
                contains = constant.XAMRIN_EXCLUDE_USER_SEGMENT.some(ele =>{
                    return userSegment.includes(ele);
                });

                logger.info(contains,"contains");
    
                if (!contains){
                    response = utils.response(responseCode.XAMRIN_APP_NOT_SUPPORTED);
                    return response;
                }
            }
        } catch (error) {
            logger.error({
                error,
                methodName: 'xamrinClientCheck',
                fileName: path.basename(__filename)
            }); 
        }
        return utils.response(responseCode.SUCCESS);
    }


    static async userLogin(requestObject) {
        logger.info({requestObject}, '-> userLogin parameters');
        let response = utils.responseFormat();
        try {
            // todo need to be removed later
            if (requestObject.clientName == 'monopoker-ios' && requestObject.appVersion == '4.17.0') {
                response.code = responseCode.SOME_INTERNAL_ERROR;
                response.message =  'Something went wrong.Please contact customer care!';
                return response
            }
            let userAddressData =  await utils.fetchAddress(requestObject)

            logger.info({
                source : requestObject.clientName,
                ip : requestObject.ip,
                addressObj : userAddressData,
                platform: constant.IGAME_APP_PLATFORM,
                methodName: 'userLogin',
                fileName: path.basename(__filename)
            });
            console.log("userAddressData",userAddressData)
            const networkNames = {
                0: 'IGAMMING',
                3: 'FANTASY',
                4: 'POKER',
                5: 'RUMMY'
            };
            

                if (userAddressData && userAddressData.isBlock) {
                    response.code = responseCode.GEO_IP_BLOCKED;
                    let networkName = networkNames[requestObject.networkId];
                    let message = responseMessage[responseCode.GEO_IP_BLOCKED]
                    .replace('STATE_NAME', userAddressData.userState)
                    .replace('NETWORK_ID', networkName); 
                    response.message = message;

                    //response.data.blockedStateList =  userAddressData.blockedStateList;
                    response.data.blockedStateList = [userAddressData.userState];
                    response.data.networkId = requestObject.networkId;
                    return response
                }
                // if (userAddressData && !userAddressData.userState) {
                //     response.code = responseCode.GEO_IP_BLOCKED;
                //     response.message = responseMessage[responseCode.GEO_IP_BLOCKED].replace('STATE_NAME','') ;
                //     response.data.blockedStateList =  userAddressData.blockedStateList;
                //     return response
                // }
            

            let blockSettings = await this.getBlockStatusFromRedis(requestObject.deviceId, requestObject.ip);
            logger.info({blockSettings}, '-> userLogin')
            if (blockSettings.isDeviceIdLoginBlocked) {
                response.code = responseCode.DEVICE_LOGIN_BLOCKED;
                response.message = responseMessage[responseCode.DEVICE_LOGIN_BLOCKED];
                return response;
            }

            if (blockSettings.isIpLoginBlocked) {
                response.code = responseCode.IP_LOGIN_BLOCKED;
                response.message = responseMessage[responseCode.IP_LOGIN_BLOCKED];
                return response;
            }

            this.checkDeviceDetailsExistAndInsert({ip: requestObject.ip, deviceId: requestObject.deviceId, clientName: requestObject.clientName,sessionId: requestObject.sessionId});
         
            requestObject.userAddress = userAddressData.userAddress || {};
            

            let userData = {};
            if (requestObject && requestObject.userName && requestObject.password) {
                userData = utils.getUserDataType(requestObject.userName);
            } else {
                userData = requestObject
            }
            let attempt = 0;
            userData.nid = requestObject.networkId || 0;
            userData.password = requestObject.password || false
            requestObject.nid = requestObject.networkId || 0
            console.log("userData 111:::: ",userData)
            let userDetails = await rawQueriesDao.getUserData(userData)
            logger.info({
                userName:userDetails.userName,
                userDetails:userDetails
            })
            if (userDetails.mobile && userDetails.mobile.toString().match(/^\d{10}$/)){
                if (!userDetails.userName || userDetails.userName.trim() == ""){
                    logger.info({
                        userId: userDetails.userId,
                        message: "user does not have a username"
                    })
                    userDetails.userName = await UserUpdate.autoUpdateUserName({
                        userId:userDetails.userId,
                        clientName:requestObject.clientName,
                        mobile:userDetails.mobile
                    });
                }
            }
            let clientCheck = await this.xamrinClientCheck(requestObject.clientName,userDetails.userId);
            if (clientCheck.code == responseCode.XAMRIN_APP_NOT_SUPPORTED){
                return clientCheck;
            }
            let deleteAccReqStatus = await UserAccountActionServices.getUserDeleteAccountRequestStatus(userDetails.userId);
            logger.info({deleteAccReqStatus}, '-> userLogin');

            let timeToBlock = config.timeToBlock;
            let allowedAttempt = config.allowedAttempt;
            let currentTime = moment(new Date());
            let lastUpdatedTime = moment(userDetails.lastFailedAttempt);
            let diffTime = currentTime.diff(lastUpdatedTime, 'minutes');
            if (diffTime >= timeToBlock['LOGIN_PASSWORD_DETECT'] && userDetails && Object.keys(userDetails).length != 0) {
                userDetails.attempt = 0;
            }
            let values = [{
                propertyName:"FOUR_COLOR_DECK"
            }]
            // code comment by kedar
            // await setUserSettingsForCard(values,userDetails.userId)
            // code comment by kedar
            if (!userDetails || Object.keys(userDetails).length == 0) {
                // send error user not found
                response.code = responseCode.USER_NOT_FOUND;
                response.message = responseMessage[responseCode.USER_NOT_FOUND];
                return response
            } else if (diffTime <= timeToBlock['LOGIN_PASSWORD_DETECT'] && userDetails.attempt >= allowedAttempt['LOGIN_PASSWORD_DETECT']) {
                let unblockTime = moment(lastUpdatedTime).add(timeToBlock['LOGIN_PASSWORD_DETECT'], 'minutes').tz("Asia/Kolkata").format('hh:mm A');

                attempt = userDetails.attempt + 1;
                response.code = responseCode.ATTEMP_EXCEED;
                response.message = responseMessage[responseCode.ATTEMP_EXCEED] + unblockTime;
            }
            else if (requestObject.password && userDetails.password != requestObject.password) {
                // send error message for user block
                attempt = userDetails.attempt + 1;
                response.code = responseCode.INVALID_PASSWORD;
                response.message = responseMessage[responseCode.INVALID_PASSWORD];
            } else if (requestObject.code && userDetails.activationCode != requestObject.code) {
                attempt = userDetails.attempt + 1;
                let attemptLeft = allowedAttempt['LOGIN_PASSWORD_DETECT'] - attempt;
                response.code = responseCode.INVALID_OTP;
                response.message = responseMessage[responseCode.INVALID_OTP];
                if (attemptLeft != -1) {
                    response.data.attemptLeft = attemptLeft;
                    response.message += attemptLeft + responseMessage[responseCode.ATTEMPT_REMAIING]
                }
                if (attemptLeft == 0) {
                    let unblockTime = moment(lastUpdatedTime).add(timeToBlock['LOGIN_PASSWORD_DETECT'], 'minutes').tz("Asia/Kolkata").format('hh:mm A');

                    response.data.attemptLeft = 0;
                    response.code = responseCode.ATTEMP_EXCEED 
                    response.message = responseMessage[responseCode.ATTEMP_EXCEED] + unblockTime  // todo  change
                }
            } 
            // by kedar
            // else if (requestObject.code && utils.timeDiff(userDetails.modifiedOn) > constant.RESEND_OTP_TIME) {
            //     console.log("In this if statement")
            //     attempt = userDetails.attempt + 1;
            //     response.code = responseCode.ATTEMP_EXCEED;   
            //     response.message = responseMessage[responseCode.ATTEMP_EXCEED];
            // } 
            else if (userDetails.status != 'active' && userDetails.status != 'inactive') { // todo : note removed due to dispute raise
                if (deleteAccReqStatus.code !== responseCode.SUCCESS) {
                    response.code = deleteAccReqStatus.code;
                    response.data = deleteAccReqStatus.data;
                    return response;
                }
                if (requestObject.deviceId) {
                    this.mapDeviceUser(requestObject.deviceId, userDetails.userId);
                }
                let userBlockData = await rawQueriesDao.getUserBlockData(userDetails.userId);
                if (userBlockData) {
                    response.data.validity = moment.unix(userBlockData.end_time).format("DD-MM-YYYY hh:mm A");
                    response.data.showDisputeOption = 0;
                    response.data.disputeRaised = userBlockData.dispute_raised;
                    let token = ""
                    if(!requestObject.fromFreshDesk){
                        token = await tokenManager.setToken({
                            userId: userDetails.userId,
                            clientName: requestObject.clientName,
                            networkId: requestObject.networkId || '0'
                        });
                    }
                    response.data.userId=userDetails.userId;
                    response.data.token = token.token;
                    let currTime = moment().unix()
                    if (userBlockData.block_type == 2) {
                        if ((currTime - Number(userBlockData.end_time)) < 7 * 24 * 60 * 60) {
                            response.data.showDisputeOption = 1;
                        }
                    } else if (userBlockData.block_type == 3) {
                        if ((currTime - Number(userBlockData.block_time)) < 7 * 24 * 60 * 60) {
                            response.data.showDisputeOption = 1;
                        }
                    }
                    if (userDetails.status == "blocked") {
                        response.code = responseCode.BLOCK;
                        response.data.type = "blocked";
                        response.message = responseMessage[responseCode.BLOCK];
                    } else if (userDetails.status == "temp blocked") {
                        response.code = responseCode.BLOCK;
                        response.message = responseMessage[responseCode.BLOCK];
                        response.data.type = "temp";
                    } else if (userDetails.status == 'fixed blocked') {
                        response.code = responseCode.BLOCK;
                        response.message = responseMessage[responseCode.BLOCK];
                        response.data.type = "fixed";
                    } else {
                        if (Object.keys(deleteAccReqStatus.data).length)
                            response.data = { ...response.data, ...deleteAccReqStatus.data };
                    }
                } else {
                    response.code = responseCode.BLOCK;
                    response.message = responseMessage[responseCode.BLOCK];
                }

                return response;
            } else {
                if (deleteAccReqStatus.code !== responseCode.SUCCESS) {
                    response.code = deleteAccReqStatus.code;
                    response.data = deleteAccReqStatus.data;
                    return response;
                }
                if (requestObject.deviceId) {
                    this.mapDeviceUser(requestObject.deviceId, userDetails.userId);
                }

                let depositAmt = await rawQueriesDao.getNumberOfApprovedTransactionsForUser(userDetails.userId);
                logger.info(depositAmt,"user data from cp_user_status.....");
                userDetails.ip = requestObject.ip;
                const filterArr = ['userId', 'userName', 'gender', 'isMobileVerified','hasTempPass']
                if(requestObject. isV2) filterArr.push('mobile')
                let usrDetails = utils.filter(userDetails, filterArr);
                userDetails.depAmt = depositAmt.length ? depositAmt[0].total_purchase_amount : 0;
                userDetails.clientName = requestObject.clientName
                userDetails.deviceId = requestObject.deviceId
                userDetails.sessionId = requestObject.sessionId;
                userDetails.userAddress = userAddressData.userAddress;
                usrDetails.havePassword =  usrDetails?.hasTempPass == "1" ? false : true
                delete usrDetails?.hasTempPass
                if(!requestObject.fromFreshDesk){
                    usrDetails.token = await this.generateToken(userDetails);
                }
                requestObject.userId = userDetails.userId;
                requestObject.userName = userDetails.userName || '';
                this.insertLoginHistory(requestObject);
                //await userSessionDao.insert({ sessionId: usrDetails.token, userId: usrDetails.userId });
                response.code = responseCode.SUCCESS;
                response.data = {...usrDetails};

                if (Object.keys(deleteAccReqStatus.data).length)
                    response.data = { ...response.data, ...deleteAccReqStatus.data };

                // based on user nps status from cp_user_status sending nps flag to loginevent
                if(depositAmt.length == 0){
                    requestObject.nps_status=false;
                }else{
                    requestObject.nps_status= depositAmt[0].nps_status == '1' ? true : false;
                }
                
                logger.info(requestObject,"sendLoginEvent ......");
                this.sendLoginEvent(depositAmt,requestObject);
               // this.callRefreshNotification(userDetails.userId); 
                this.updateFreeRolluser({
                    userId: userDetails.userId
                })
                if (requestObject.code) {
                    this.updateMobileVerification(requestObject, userDetails)
                }
                // Send apxor event on successful login
                let FTD = true;
                if (depositAmt && depositAmt.length > 0) {
                    if('total_purchase_count' in depositAmt[0] &&  depositAmt[0].total_purchase_count > 0){
                        FTD = false;
                    }
                }    
                let apxorUserData = { ...userDetails, 
                    ...userAddressData.userAddress, 
                    FTD  
                };
                // this.sendApxorEvent(apxorUserData);
            }
            await this.updateFailedAttempt(userDetails.userId, attempt, response.code);
        } catch (error) {
            throw error;
        }
        console.log(response ,">>>>>>")
        return response;
    }

    static async adminLogin({
        userName,
        password
    }) {
        let response = utils.responseFormat();
        try {
            let user = await userDao.findOne({
                userName
            }, ['userName', 'userId', 'isAdmin', 'email', 'password', 'status', 'lastLogin','hasTempPass','network_id'])
            if (!user) {
                response.code = responseCode.USER_NOT_FOUND;
                return response;
            }
            if (user && user.isAdmin != 'Y') {
                response.code = responseCode.NOT_ADMIN;
                return response;
            }
            if (user && !['active', 'blocked'].includes(user.status)) {
                response.code = responseCode.NOT_ACTIVE;
                return response;
            }

            if (user && user.password != password) {
                response.code = responseCode.INVALID_PASSWORD;
                return response;
            }
            let userDetail = utils.filter(user, ['userName', 'email', 'lastLogin']);
            // TODO: Replace hardcoded Main module with DB interaction
            response.data = {
                userDetail,
                modules
            };
            response.data.token = await this.generateToken(user);
            return response;
        } catch (e) {
            throw e;
        }
    }

    static async sfsLogin({
        userId,
        sfsToken
    }) {
        let response = utils.responseFormat(responseCode.INVALID_USER_TOKEN);
        try {
            let redisToken = await redis.get(`st_${userId}`);
            if (redisToken && redisToken == sfsToken) {
                response.code = responseCode.SUCCESS;
                response.data.token = await this.generateToken({
                    userId
                });
            }
            return response;
        } catch (error) {
            throw error;
        }
    }


    static async webLogin({
        userId,
        webToken,
        clientName
    }) {
        let response = utils.responseFormat(responseCode.INVALID_USER_TOKEN);
        try {
            let redisToken = await redis.get(`web_token_${userId}`);

            if (redisToken) {
                redisToken = JSON.parse(redisToken)
                if (redisToken.access_token == webToken) {
                    response.code = responseCode.SUCCESS;
                    let token = await tokenManager.setToken({
                        userId,
                        clientName
                    });

                    response.data.token = token.token;
                }

            }
            return response;
        } catch (error) {
            throw error;
        }
    }



    /*
     * @params userId this is the unique for each user
     * @params platform this is selected by user on which mode its want
     * to take otp like mobile/email
     * @params source  The source is on which website or link user redirect
     *  @description : This function is used to send otp on registerd phone
     *  number/email depend on user choice
     */
    static async sendLoginOtp({
        userId,
        platform,
        source,
        domainKey = 'igame.com',
        appCode
    }) {
        let responseObject = {
            code: responseCode.USER_NOT_FOUND,
            data: {},
            message: '',
        };
        try {

            let userDetails = await rawQueriesDao.getUserData({
                userId
            });
            let token = userDetails.activationCode
            
            if ((utils.timeDiff(userDetails.modifiedOn) > 4)) {
                token = utils.random();
                userDao.update({
                    userId
                }, {
                    activationCode: token
                });
            }
            switch (platform) {
                case 'mobile':
                    const params = {
                        userId: parseInt(userId),
                        devName: constant.IGAME,
                        mobile: userDetails.mobile,
                        templateData: {
                            code: token,
                            source: domainKey || constant.IGAME,
                            appCode:appCode,
                        }
                    }
                    await utils.sendOtpSms(params)
                    responseObject.message = "One time Password (OTP) has been sent to  " + utils.maskMobile(userDetails.mobile);
                    break;
                case 'email':

                    await utils.post(constant.SEND_EMAIL, {
                        userId: parseInt(userId),
                        devName: constant.OTP_EMAIL_USER_ACTIVATION,
                        email: userData.email,
                        templateData: {
                            activationCode: String(token)
                        }
                    });
                    responseObject.message = "One time Password (OTP) has been sent to  " + utils.maskemail(userDetails.email);
                    break;
            }
            responseObject.code = responseCode.SUCCESS;
        } catch (error) {
            logger.error({
                error: error,
                methodName: 'sendLoginOtp',
                fileName: path.basename(__filename)
            });
            throw error;
        }
        return responseObject;
    }

    static async updateFreeRolluser({
        userId
    }) {
        try {
            let response = utils.responseFormat(responseCode.SUCCESS);
            let user = await freerollUsersDao.findOne({
                userId,
                status: 'freeroll',

            }) || {};

            if ('userId' in user) {
                // let resp = await utils.post(constant.API_STATUS_UPDATE, {
                //     userId,
                //     isFreeRoll: true
                // })
              //  if (resp.code == 200) {
                    freerollUsersDao.update({
                        userId,
                        status: 'freeroll',
                    }, {
                        status: 'transformed'
                    })
               // }

            }
            return response
        } catch (error) {
            logger.error({
                err: error,
                stack: error.stack,
                methodName: 'updateFreeRolluser',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    static async updateFreeRolluserStatus({
        userId,
        isFreeRoll
    }) {
        try {
            let response = utils.responseFormat(responseCode.SOME_INTERNAL_ERROR);
            if (userId && isFreeRoll) {
                await userDao.update({
                    userId
                }, {
                    status: 'transformed'
                })

                response.code = responseCode.SUCCESS
            }

            return response
        } catch (error) {
            throw error;
        }
    }

    static async detectUser({ user, source,resend=false, signupCode = '',otp,clientName,
    deviceId = '', attemptLeft = -1,domainKey = 'igame.com', reqFrom ='SIGNUP' ,networkId=0,appCode,appFlyerId}) {
        let responseObject = {
        code: responseCode.USER_NOT_FOUND,
        data: {},
        message: ''
        }
        try {
            let userData = utils.getUserDataType(user);
            userData.nid = networkId;
            let userDetails =  await rawQueriesDao.getUserData(userData) || {};
            if (Object.entries(userDetails).length === 0 && reqFrom == "LOGIN" && source != "RAF" ) {
                responseObject.code=responseCode.USER_NOT_FOUND
                let reqParams = {
                    mobile : user,
                    networkId,
                    fromServer:true,
                    password:"",
                    source,
                    appFlyerId

                }
                await registrationServices.register(reqParams);
                userDetails = await rawQueriesDao.getUserData(userData);
            }
            // let fromFreshDesk =  reqFrom === "FRESHDESK" || false
            reqFrom = reqFrom === "FRESHDESK" ? "LOGIN" : reqFrom
            if (Object.entries(userDetails).length !== 0) {
                    // send login OTP
                    if(source != 'RAF' && source != 'landing_page'){
                        responseObject = await forgotPasswordServices.sendOtp({
                            userId : userDetails.userId,
                            platform : 'mobile',
                            source,
                            domainKey,
                            resend,
                            networkId,
                            attemptLeft,
                            appCode,
                            // fromFreshDesk
                        })
                    } else {
                        responseObject = utils.response(responseCode.SUCCESS, {});
                    }
                        
                    responseObject.data.isLogin = true;
             
                } else {
                    // send register OTP
                    if(userData.userDataType == 'EMAIL_ID' ){
                        responseObject.code=responseCode.USER_NOT_FOUND;
                    }else if(userData.userDataType == 'USER_NAME'){
                        responseObject.code=responseCode.USER_NOT_FOUND;
                    }else {
                        if(reqFrom == 'SIGNUP' ) {
                            responseObject = await registrationServices.sendOtp({
                                mobile : user ,
                                platform : 'mobile',
                                source,
                                domainKey,
                                resend,
                                attemptLeft,
                                signupCode,
                                deviceId,
                                networkId,
                                appCode
                            });
                        }
                        responseObject.data.isLogin = false;
                    }
                }    
           
        } catch (error) {
            console.log("Error  :: ",error)
            throw error;
        }
        return responseObject;
    }

    static async updateMobileVerification(requestObject, userDetails) {
        try {
            if(userDetails && requestObject.code == userDetails.activationCode && !userDetails.isMobileVerified) {
                await userProfileDao.update({
                            userId : userDetails.userId
                            }, {
                            isMobileVerified : 1
                });
            } else {} // we are verifying only primary number 
            
            // if (requestObject && requestObject.mobile && userDetails && !(userDetails.isMobileVerified && userDetails.isAltMobileVerified)) {
            //     if (requestObject && requestObject.mobile == userDetails.mobile && !userDetails.isMobileVerified) {
            //         await userProfileDao.update({
            //             userId : userDetails.userId
            //         }, {
            //             isMobileVerified : 1
            //         });
            //     } else if (requestObject && requestObject.mobile == userDetails.altNumber && !userDetails.isAltMobileVerified) {
            //         await userProfileDao.update({
            //             userId : userDetails.userId
            //         }, {
            //             isAltMobileVerified : 1
            //         });
            //     }

            // }
            return;
        } catch (error) {
            throw error;
        }
    }

    static async userAutoLogin(requestObject) {
        try {
            // Will be removed later;
            let {ip,userId} = requestObject;
            let headers = {
                "content-type": "application/json",
                "Accept": "application/json",
                "app-key" : config.POKER_KEY_KYC
            }
            logger.info({data: requestObject, msg: 'INFO: auto user login request'});
            let responseObj = utils.responseFormat();
            // we will perform auto login activity here;
            await userAutoLoginHistoryDao.insert({
                uid: requestObject.userId,
                ip: requestObject.ip,
                lat: requestObject.lat || "0",
                long: requestObject.long || "0",
                clientName: requestObject.clientName,
                // addr: addr
            })

            let eventData = {
                userId: userId,
                nps_status: false
            }

            let npsStatusForUser = await rawQueriesDao.getNpsStatus(userId);
            if(npsStatusForUser && npsStatusForUser[0].nps_status){
                eventData.nps_status = npsStatusForUser[0].nps_status == '1' ? true : false;
            }
            messagePublisher.publish('autoLogin',eventData);
            
            let FTD = true;
            let depositAmt = await rawQueriesDao.getNumberOfApprovedTransactionsForUser(requestObject.userId);
            if (depositAmt && depositAmt.length > 0) {
                if('total_purchase_count' in depositAmt[0] &&  depositAmt[0].total_purchase_count > 0){
                    FTD = false;
                }
            }
            let userDetails = await rawQueriesDao.getUserData({userId: requestObject.userId});
            let userAddressData =  await utils.fetchAddress(requestObject)

            let apxorUserData = { 
                ...userDetails, 
                ...userAddressData.userAddress, 
                FTD  
            };
            // this.sendApxorEvent(apxorUserData);

            responseObj.data = {
                userId: requestObject.userId
            }
            return responseObj;
        } catch (error) {
            throw error;
        }
    }

    static async sendApxorEvent(userData){
        try{
            // Send on successful login
            let { userId, userName, city, FTD, isEmailVerified } = userData;

            let headers = {
                "content-type": "application/json",
                "Accept": "application/json",
                "app-key" : config.POKER_KEY_KYC
            }
            let [userKycStatus,stwEnabledResponse] = await Promise.all([
                utils.get(
                    constant.API_KYC_USER_STATUS, 
                    { userId: userData.userId },
                    false,
                    headers
                ),
                utils.get(
                    constant.API_USER_STW_SEGMENT,
                    {userId: userData.userId},
                    true
                )
            ])
            
            let stwEnabled = false
            if (stwEnabledResponse.code == responseCode.SUCCESS){
                stwEnabled = stwEnabledResponse.data.STW_ENABLED
            }

            if(userKycStatus.code == responseCode.SUCCESS){
                
                delete userKycStatus.data.isSelfieMandatory;
                delete userKycStatus.data.s3URL;

                let eventData = {
                    KYC: userKycStatus.data.isKycVerified,
                    PAN: userKycStatus.data.isPanVerified,
                    SELFIE: userKycStatus.data.isSelfieVerified,
                    BANK: userKycStatus.data.isBankVerified,
                    FULL_NAME: userKycStatus.data.fullName || '',
                    USER_NAME: userName,
                    LOCATION: city,
                    EMAIL: isEmailVerified ? 'Verified' : 'Not-Verified',
                    FTD,
                    STW_ENABLED: stwEnabled,
                    userId,
                };
                messagePublisher.publish('APXOR_ATTR', eventData)
            } 
        
        }catch(error) {
            logger.info({
                err: error,
                methodName: 'sendApxorEvent',
                message: 'code breakdown at sendApxorEvent',
                filename: path.basename(__filename)
            })
        }
    }
};
