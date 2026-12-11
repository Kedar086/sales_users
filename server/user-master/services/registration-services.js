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
const checkUserNameExistsServices = require('./check-username-exists-services');
const utils = require('../../utils/utils');
const constant = require('../../utils/constants');
const taskQueue = require('../../utils/task-queue-rabbit');
const seneca = require('../../utils/seneca');
const visitorQueue = require('../../utils/visitor-queue-rabbit');
const referFriendQueue = require('../../utils/refere-friend-queue-rabbit');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const redis = require('../../redis/redis-manager');
const Sequelize = require('../../utils/db-connection').cardPlayPool;
const moment = require('moment');
const Crypto = require('crypto');
const logger = require('../../utils/logger').logger;
const messagePublisher = require('../../utils/message_publisher');
const gethashValueFromRedis = require('../../utils/get-sys-props-from-redis');

const path = require('path');
const {
	SEND_SMS,
	SEND_EMAIL,
	API_ADD_USER_BANKING_INFO,
	API_SET_INSTA_REDEEM_FLAG,
	API_USER_REGISTER_OTP,
	API_USER_REGISTER,
	API_CREATE_USER_GAME_SETTING,
	API_GRANT_REGISTRATION_BONUS,
	API_ADD_USER_ACCOUNT,
	SUSPECTED_USER_EMAIL,
	LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY,
	TEMP_PASS,
	API_CREDIT_SIGNUP_BONUS,
	API_SIGNUP_CALL,
} = require('../../utils/constants');
const sequelize = require('sequelize');
const Op = sequelize.Op;

module.exports = class RegistrationService {
	static async register(parameters) {
		try {
			console.log("parameters ::", parameters)
			let { fromServer } = parameters;
			let referCode = parameters.referCode || parameters.signupCode
			if (fromServer) {
				delete parameters.fromServer;
			}
			logger.info(parameters, ' -> parameters');
			let response = utils.responseFormat();
			let referralUrl = '';
			if (parameters.sessionId) {
				let getData = await redis.getHashAll(parameters.sessionId);
				console.log('getData:', getData);
				referralUrl = getData.ref || '';
			}
			console.log('referralUrl:', referralUrl);
			if (parameters && parameters.isUserExists) {
				response.code = responseCode.CASH_USER_LOGIN;
				return response;
			}
			let isTempPass = false;
			let tempPassword = '';

			/* fetch the detail of rocket user from database on basis of mobile id.
			 */
			parameters.isRocketUser = false;
			let rocketUser = {};
			if (parameters.mobile) {
				rocketUser = await rawQueriesDao.getRocketUser(
					parameters.mobile
				);
				parameters.isRocketUser =
					rocketUser && rocketUser.flag == 0 ? true : false;
			}
			if (!fromServer) {
				response = await this.validateDetails(parameters);
				console.log('validate :::::', response);
			}

			if (response.code != responseCode.SUCCESS) {
				return response;
			}

			let t = await Sequelize.transaction();
			let options = { transaction: t };
			let checkDuplicateUser = {};
			try {
				if (parameters.isRocketUser) {
					//If user is from offline event we will update his temporary id in cp_user
					let userInfo = utils.filter(parameters, [
						'mobile',
						'userId',
						'userName',
						'screenName',
						'email',
						'password',
						'activationCode',
						'status',
						'ipAddress',
						,
						'networkId',
					]);
					let updateStatus1 = await userDao.update(
						{ userId: rocketUser.userId },
						userInfo
					);
					let updateResult2 = await rawQueriesDao.markRocketUserUsed(
						parameters.mobile
					);
					if (!updateStatus1 || !updateResult2) {
						throw new Error(responseCode.SOME_INTERNAL_ERROR);
					}
					response.data.userId = parameters.userId =
						rocketUser.userId;
				} else {
					//Add user meta into database
					// Create a new user in database table
					let freeRollResp = {};
					if (
						parameters.appName == 'freerollUser' &&
						!parameters.isFreeRoll
					) {
						let liveRegister = {
							...parameters,
							...{ isFreeRoll: true },
						};
						freeRollResp = await utils.post(
							API_USER_REGISTER,
							liveRegister
						);

						if (freeRollResp && freeRollResp.code == 200) {
							parameters.userId = freeRollResp.data.userId;
						} else {
							return freeRollResp;
						}
					}
					let userAddress = await this.getAddress(parameters);
					parameters = { ...parameters, ...userAddress };
					if (!parameters.password.length) {
						isTempPass = true;
						tempPassword = utils.generatePassword();
						parameters.password = Crypto.createHash('sha256')
							.update(tempPassword)
							.digest('hex');
						parameters.hasTempPass = 1;
						response.data.tempOtp = parameters.activationCode =
							utils.random();
					}
					console.log("parameters ::: ", parameters)
					let sourceInfo = utils.filter(parameters, [
						'userId',
						'country',
						'city',
						'state',
						'clientName',
						'source',
						'utmSource',
						'url1',
						'url2',
						'utmCampaign',
						'utmContent',
						'utmKeyword',
						'utmMedium',
						'appFlyerId',
						'referralUrl',
						'domainKey',
						'networkId'
					]);
					sourceInfo.name = sourceInfo.utmSource || sourceInfo.source;
					sourceInfo.referralUrl = referralUrl;
					if (
						parameters &&
						referCode &&
						referCode != ''
					) {
						sourceInfo.name = 'RAF';
					}
					console.log("sourceInfo :::: ::", sourceInfo.appFlyerId)
					if (sourceInfo && sourceInfo.appFlyerId) {
						sourceInfo.registerFlyerId = sourceInfo.appFlyerId;
					}
					delete sourceInfo.source;

					let userInsert = utils.filter(parameters, [
						'userId',
						'userName',
						'screenName',
						'password',
						'email',
						'ipAddress',
						'referredBy',
						'activationCode',
						'deviceId',
						'networkId'
					]);

					parameters.source = sourceInfo.name || '';
					parameters.userName = userInsert.userName || '';
					// userInsert.screenName =userInsert.username || '';
					// parameters.screenName = parameters.userName || '';
					checkDuplicateUser = await this.checkDuplicateUser(
						parameters
					);
					logger.info(checkDuplicateUser, ' -> checkDuplicateUser');

					if (!checkDuplicateUser.allowRegister) {
						await t.commit();
						response.code = responseCode.MAX_USER_REGISTER_EXCEED;
						return response;
					}

					if (
						checkDuplicateUser.specialTag &&
						checkDuplicateUser.specialTag != undefined
					) {
						sourceInfo.specialTag = checkDuplicateUser.specialTag;
					}

					if (
						parameters.email &&
						parameters.email.length &&
						parameters.appName == 'freerollUser'
					) {
						userInsert.status = 'active';
					}
					// if (checkDuplicateUser.isDuplicate) {
					//     userInsert.status = 'blocked';
					// }

					if (parameters.isFreeRoll) {
						// updating the source url1 in case of freeroll user register.
						parameters.url1 = 'freerollUser';
					}

					let { userId } = await userDao.insert(userInsert, options);
					response.data.userId =
						parameters.userId =
						sourceInfo.userId =
						userId;
					sourceInfo.sessionId = parameters.transactionId || '';

					if (checkDuplicateUser.isDuplicate) {
						messagePublisher.publish('USER_BLOCK_UNBLOCK', {
							userId,
							status: 'block',
						});
					}

					let profileInfo = utils.filter(parameters, [
						'userId',
						'mobile',
						'networkId',
					]);
					let utmInfo = utils.filter(parameters, [
						'userId',
						'utmMatchtype',
						'utmDevice',
						'utmAdgroup',
						'utmCreative',
						'utmPlacement',
						'utmAdposition',
						'signupCode',
					]);

					let mobileVerfied = 0;
					if (parameters.mobile && parameters.mobile.length) {
						mobileVerfied = 1;
						profileInfo.isMobileVerified = 1;
					}

					if (
						parameters.email &&
						parameters.email.length &&
						parameters.appName == 'freerollUser'
					) {
						profileInfo.isEmailVerified = 1;
					}
					profileInfo.networkId = parameters.networkId;
					profileInfo.gender = '';
					profileInfo.linuxModifiedOn = new Date().getTime() / 1000;

					if (
						parameters &&
						parameters.passportNumber &&
						parameters.appName == 'dptUser'
					) {
						let userPassport = await userProfileDao.findOne({
							passport: parameters.passportNumber,
						});
						if (userPassport) {
							t.rollback();
							return utils.response(
								responseCode.DUPLICATE_PASSPORT,
								{}
							);
						}
						profileInfo.passport = parameters.passportNumber;
						profileInfo.isEmailVerified = 1;
					}

					await Promise.all([
						userProfileDao.insert(profileInfo, options),
						userGeneralInfoDao.insert({ userId }, options),
						userSourceDao.insert(sourceInfo, options),
						userAddressDao.insert({ userId }, options),
						rawQueriesDao.insertIntoUserAccount(
							{ userId },
							options
						),
						mobileVerificationDao.insert(
							{
								userId,
								verified: mobileVerfied,
								mobile: profileInfo.mobile,
								created: new Date(),
							},
							options
						), //Add user mobile to mobile verification table
						utmParametersDao.insert(utmInfo, options), //utm parameter
						rawQueriesDao.insertUserSourceDetail(
							parameters,
							options
						),
					]);
					console.log("parameters.source ::: ", parameters.source)

					if (
						(checkDuplicateUser.userByDeviceId ||
							checkDuplicateUser.userByIp ||
							checkDuplicateUser.userByPassword) &&
						checkDuplicateUser.isDuplicate
					) {
						checkDuplicateUser.userId = userId;
						checkDuplicateUser.userName = parameters.userName;
						checkDuplicateUser.mobile = parameters.mobile;
						// this.sendDuplicateUserAlertMail(checkDuplicateUser);
					}

					if (parameters.isFreeRoll) {
						let dataToInsert = {
							userId: parameters.userId,
							status: 'freeroll',
							linuxAddedOn: new Date().getTime() / 1000,
							linuxModifiedOn: new Date().getTime() / 1000,
						};
						await freerollUsersDao.insert(dataToInsert, options);
					}

					if (
						parameters.appName == 'dptUser' &&
						parameters.source == 'deltin_panel_direct_entry'
					) {
						let emailData = {
							email: parameters.email,
							devName: constant.DPT_NRI_REGISTER_TEMPLATE_NAME,
							templateData: {
								LINK: constant.DELTIN_APP_URL,
							},
						};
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
							linuxModifiedOn: new Date().getTime() / 1000,
						};
						await networkUsersDao.insert(dataToInsert, options);
					}
				}
				await t.commit();
			} catch (error) {
				t.rollback();
				throw error;
			}

			// when user is created then  a signupcall and sendRegistrationEvent is required for each user
			if (parameters.appName != 'networkUser') {
				// if user is network user then entry should not be made into webengage
				Promise.all([
					this.addSignupCall(
						parameters,
						checkDuplicateUser.isDuplicate
					),
					this.sendRegistrationEvent(parameters),
				]);
			}

			Promise.all([
				utils.post(API_ADD_USER_BANKING_INFO, {
					userId: parameters.userId,
				}),
				utils.get(API_CREATE_USER_GAME_SETTING, {
					userId: parameters.userId,
				}), //Code to enter ng-imp-info
			]);
			if (isTempPass) {
				// utils.post( SEND_SMS, {                   // send temp Password
				//     userId: parseInt(parameters.userId),
				//     devName: TEMP_PASS,
				//     mobile: parameters.mobile,
				//     templateData: {
				//         password: tempPassword
				//     }
				// })
			}

			// grant signup bonus
			if (!checkDuplicateUser.isDuplicate) {
				utils
					.post(API_SET_INSTA_REDEEM_FLAG, {
						userId: parameters.userId,
						isInstaRedeem: 0,
					})
					.then(() => {
						logger.info({
							instaRedeem: true,
							mgs: 'insta_redeem_enabled',
						});
					});

				let bonusReqObj = {
					userId: parameters.userId,
					bonusCode: '',
					source: '',
					clientName: parameters.clientName,
					isInternal: true,
				};

				logger.info({
					bonus_object: bonusReqObj,
					bonus_url: API_CREDIT_SIGNUP_BONUS,
					mgs: 'bonus_params',
				});
				utils
					.post(API_CREDIT_SIGNUP_BONUS, bonusReqObj)
					.then((signUpBonus) => {
						logger.info({
							bonus_result: signUpBonus,
							mgs: 'bonus_credit_result',
						});
					})
					.catch((err) => {
						logger.error({
							err,
							msg: 'bonus_credit_failed',
							bonus_object: bonusReqObj,
						});
					});

				
				if (referCode) {
					rawQueriesDao
						.checkReferralCode(referCode)
						.then((checkReferralCode) => {
							if (checkReferralCode?.referCode) {
								let referFriendEvent = {
									event: 'signup',
									userId: Number(parameters.userId),
									referralCode: String(
										checkReferralCode.referCode
									),
								};
								referFriendQueue.push(
									JSON.stringify(referFriendEvent)
								);
								logger.info({
									msg: 'refer_event_sent',
									referFriendEvent,
								});
							}
						})
						.catch((err) => {
							logger.error({ err, msg: 'refer_event_failed' });
						});
				}
			} else {
				utils
					.post(API_SET_INSTA_REDEEM_FLAG, {
						userId: parameters.userId,
						isInstaRedeem: 0,
					})
					.then(() => {
						logger.info({
							instaRedeem: false,
							mgs: 'insta_redeem_disabled',
						});
					});
			}

			return response;
		} catch (error) {
			//since we are throwing error message if any error found we will return failed to register
			throw error;
		}
	}

	static async validateDetails({
		isFreeRoll = false,
		appName,
		email,
		userName,
		networkId,
		mobile = '',
		isRocketUser,
		otp,
		source,
		signupCode,
		attemptLeft = -1,
	}) {
		let response = utils.responseFormat();
		try {
			if (!isFreeRoll && appName != 'networkUser') {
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
				response = await checkUserNameExistsServices({ userName });
				if (response.data.status) {
					throw new Error(responseCode.USERNAME_ALREADY_EXIST);
				}
			}

			if (!isRocketUser && mobile.length) {
				await this.validateMobile({ mobile, networkId });
			}
			return response;
		} catch (error) {
			if (Number(error.message)) {
				response.code = parseInt(error.message);
				response.message = responseMessage[response.code];
				response.data.attemptLeft = attemptLeft;
				response.message +=
					attemptLeft +
					responseMessage[responseCode.ATTEMPT_REMAIING];
				return response;
			}
			throw error;
		}
	}

	static async validateMobile({ mobile, networkId }) {
		try {
			let response = await checkMobileExistsServices({
				mobile,
				networkId,
			}); // todo update
			if (response.data.status) {
				throw new Error(responseCode.DUPLICATE_MOBILE_NUMBER);
			}
		} catch (error) {
			throw error;
		}
	}

	static async addSignupCall(
		{ userId, appName, source, mobile },
		isDuplicateUser
	) {
		try {
			// if user belongs to below loanding page then return
			if (
				['freerollUser', 'pokerfreeroll', 'networkUser'].includes(
					appName
				)
			) {
				return;
			}

			if (isDuplicateUser) {
				logger.info({
					methodName: 'addSignupCall',
					info: 'Found Duplicate User ' + userId,
					fileName: path.basename(__filename),
				});
				return;
			}

			if (config.testMobileUsers.includes(mobile)) {
				logger.info({
					methodName: 'addSignupCall',
					info: 'Found Test Mobile User ' + mobile,
					fileName: path.basename(__filename),
				});
				return;
			}
			// check for landing page for which sign up call is not required
			let landingPageExcludeList = await redis.get(
				LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY
			);
			if (!landingPageExcludeList) {
				landingPageExcludeList = await rawQueriesDao.getWebsiteConfig(
					LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY
				);
			}

			if (!landingPageExcludeList) {
				return;
			}
			landingPageExcludeList = JSON.parse(landingPageExcludeList);

			if (landingPageExcludeList.includes(source)) {
				return;
			}

			let key = 'SIGNUP_CAMPAIGN_ID';
			let campaignId = await redis.get(key);

			if (!campaignId) {
				campaignId = await rawQueriesDao.getWebsiteConfig(key);
			}
			// get the  all agentId which is required for user calling if
			// exists in redis then ok otherwise check in database
			let agentId = 0;
			key = 'signupCalling_agent';
			let agentList = await redis.get(key);

			if (!agentList) {
				agentList = await rawQueriesDao.getWebsiteConfig(key);
			}

			if (!agentList) {
				return;
			}

			agentList = JSON.parse(agentList);
			logger.info({
				methodName: 'addSignupCall',
				info: 'agentList ' + JSON.stringify(agentList),
				fileName: path.basename(__filename),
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
				fileName: path.basename(__filename),
			});
			// if active Agent is only 1 then  assign call to same particular agent
			if (activeAgent.length == 1) {
				agentId = activeAgent[0];
			} else if (activeAgent.length > 1) {
				agentId = await rawQueriesDao.getAvailableAgent({
					campaignId,
					activeAgent,
				});
			}
			logger.info({
				methodName: 'addSignupCall',
				info:
					'agentId: ' +
					agentId +
					' ,campaignId: ' +
					campaignId +
					' ,userId: ' +
					userId,
				fileName: path.basename(__filename),
			});
			//  assign  the call to particular agent on the basis of their call assigned history
			agentId = parseInt(agentId);
			await rawQueriesDao.assignAgentToUser({
				campaignId,
				userId,
				agentId,
			});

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
				fileName: path.basename(__filename),
			});
		}
	}

	static async sendRegistrationEvent(data) {
		try {
			let data1 = { ...data };

			delete data1.password;
			delete data1.email;
			delete data1.mobile;
			delete data1.otp;
			if (!data1.userId) {
				return;
			}

			if (config.rabbitmqStatus == 1) {
				// let marketingAutomationEvent = {
				//     e: 'userRegistration',
				//     u: userId,
				//     datetime: moment().unix(),
				//     p: [
				//         { ky: 'platform', vl: clientName, tp: 's' },
				//         { ky: 'source', vl: source, tp: 's' },
				//         { ky: 'user_name', vl: userName, tp: 's' },
				//         { ky: 'ip_address', vl: ip, tp: 's' },
				//         { ky: 'user_id', vl: userId, tp: 'n' },
				//         { ky: 'datetime', vl: moment().unix(), tp: 'n' }
				//     ]
				// };
				// taskQueue.push(JSON.stringify(marketingAutomationEvent));
				messagePublisher.publish('registration', data1);
				if (config.marketingAutomation == 2) {
					visitorQueue.push(
						JSON.stringify({
							user_id: data1.userId,
							apiMethod: constant.POST_METHOD,
						})
					);
				}
			}
		} catch (error) {
			throw error;
		}
	}

	static async sendOtp({
		mobile,
		source,
		resend = false,
		signupCode = '',
		otp,
		clientName,
		deviceId = '',
		attemptLeft = -1,
		domainKey = 'igame.com',
		networkId,
		appCode,
	}) {
		let response = utils.responseFormat();
		try {
			if (deviceId != '') {
				await this.validateDevice({ deviceId });
			}

			await this.validateMobile({ mobile, networkId });

			let code = utils.generateOtp();

			if (resend) {
				let { transactionToken, modified } =
					await rawQueriesDao.getTempMobileDetails(mobile);

				const diff = utils.timeDiff(
					utils.treatAsLocal(modified),
					false,
					true
				);

				if (diff < constant.OTP_RESEND_TIME_SEC) {
					response = utils.response(
						responseCode.INVALID_RESEND_OTP_REQUEST,
						{}
					);
					return response;
				}
				if (
					transactionToken?.length > 0 &&
					utils.timeDiff(modified) < constant.RESEND_OTP_TIME
				) {
					code = transactionToken;
				}
			}
			appCode = appCode || code;
			await rawQueriesDao.setTempMobileDetails({
				mobile,
				source,
				verified: 0,
				code,
			});
			// by kedar
			// commenting this because of sms service is not available right now - kedar
			if (!otp) {
				let params = {
					userId: 0,
					devName: constant.IGAME,
					mobile,
					networkId,
					templateData: {
						code,
						source: domainKey || constant.IGAME,
						appCode,
					},
				};
				await utils.sendOtpSms(params);
			}
			// commenting this because of sms service is not available right now - kedar
			// by kedar
			response.data.otpExpireTime = constant.RESEND_OTP_TIME;
			response.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
			response.data.attemptLeft = attemptLeft;
			response.data.code = code;
			response.message =
				'OTP has been sent to ' + utils.maskMobile(mobile);
			// response.message = `OTP has been sent to <br><b>${utils.maskMobile(mobile)}</b>`;
			if (attemptLeft == 0) {
				response.message =
					responseMessage[responseCode.MAX_REDEND_EXCEED];
			}
			return response;
		} catch (error) {
			console.log('error message :: ', error.message);
			if (Number(error.message)) {
				response.data.attemptLeft = attemptLeft;
				response.code = parseInt(error.message);
				return response;
			}
			throw error;
		}
	}

	static async verifyOtp({
		mobile,
		otp,
		source,
		changeStatus = true,
		attemptLeft,
	}) {
		try {
			let { transactionToken, verified, modified } =
				await rawQueriesDao.getTempMobileDetails(mobile);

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
				rawQueriesDao.setTempMobileDetails({
					mobile,
					verified: 1,
					source,
					code: transactionToken,
				});
			}
		} catch (error) {
			throw error;
		}
	}

	static async checkDuplicateUser({
		password,
		ipAddress,
		deviceId,
		source,
		clientName,
		mobile,
	}) {
		try {
			// let {password, ipAddress, deviceId, source, userName, mobile} = await rawQueriesDao.getUserDataForDuplicate({userId});
			let isDuplicate = false;
			let allowRegister = true;

			if (
				(ipAddress == '' || ipAddress == null) &&
				(deviceId == '' || deviceId == null)
			) {
				return { isDuplicate, allowRegister };
			}

			let bypassRestriction = await gethashValueFromRedis(
				constant.SYSTEM_PROPERTY_KEY,
				[
					constant.SYSTEM_PROPERTIES
						.BYPASSED_MOBILES_FROM_RESTRICTION,
					constant.SYSTEM_PROPERTIES.BYPASSED_IPS_FROM_RESTRICTION,
				]
			);
			logger.info(bypassRestriction, '-> bypassRestriction');
			if (
				bypassRestriction.code == responseCode.SUCCESS &&
				bypassRestriction.data
			) {
				if (
					(bypassRestriction.data.bypassedMobilesFromRegRestriction &&
						bypassRestriction.data.bypassedMobilesFromRegRestriction.includes(
							mobile
						)) ||
					(bypassRestriction.data.bypassedIpsFromRestriction &&
						bypassRestriction.data.bypassedIpsFromRestriction.includes(
							ipAddress
						))
				)
					return { isDuplicate, allowRegister };
			}

			let userByDeviceId = false;
			let userByPassword = await rawQueriesDao.getUserDuplicateData({
				password,
			});
			let userByIp = ipAddress
				? await rawQueriesDao.getUserDuplicateData({ ipAddress })
				: false;
			logger.info(userByPassword, '-> userByPassword');
			logger.info(userByIp, ' -> userByIp');

			let specialTag;

			//if(clientName && config.deviceIdSupportedClients.includes(clientName)) {
			if (
				deviceId &&
				clientName &&
				(config.deviceIdSupportedClients.includes(clientName) ||
					config.deviceIdSupportedBrowser.includes(clientName))
			) {
				userByDeviceId = await rawQueriesDao.getUserDuplicateData({
					deviceId,
				});
				logger.info(userByDeviceId, ' -> userByDeviceId');
			}
			if (
				(userByDeviceId &&
					userByDeviceId.length >= constant.MAX_SIGNUP_ALLOWED) ||
				(userByIp && userByIp.length >= constant.MAX_SIGNUP_ALLOWED) ||
				(userByPassword &&
					userByPassword.length >= constant.MAX_SIGNUP_ALLOWED)
			) {
				isDuplicate = true;
				allowRegister = false;
			} else if (
				userByDeviceId &&
				userByDeviceId.length >=
				constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR &&
				userByDeviceId.length < constant.MAX_SIGNUP_ALLOWED
			) {
				isDuplicate = true;
				specialTag = 'DUPLICATE_DEVICE';
			} else if (
				userByIp &&
				userByIp.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR &&
				userByIp.length < constant.MAX_SIGNUP_ALLOWED
			) {
				isDuplicate = true;
				specialTag = 'DUPLICATE_IP';
			} else if (
				userByPassword &&
				userByPassword.length >=
				constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR &&
				userByPassword.length < constant.MAX_SIGNUP_ALLOWED
			) {
				isDuplicate = true;
				specialTag = 'DUPLICATE_PASSWORD';
			}
			return {
				isDuplicate,
				allowRegister,
				userByDeviceId,
				userByIp,
				userByPassword,
				specialTag,
			};
		} catch (error) {
			logger.error({
				err: error,
				methodName: 'checkDuplicateUser',
				fileName: path.basename(__filename),
			});
		}
	}

	static async sendDuplicateUserAlertMail({
		userId,
		userName,
		mobile,
		userByDeviceId,
		userByIp,
		userByPassword,
	}) {
		let mssg;
		mssg =
			'Username :-' +
			userName +
			' Suspected for account duplicate (mobile - ' +
			mobile +
			')<br/><br/>';
		if (userByIp.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
			mssg +=
				"<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same IP</th><th>mobile</th></tr>";
			for (let i = 1, len = userByIp.length + 1; i < len; i++) {
				let currentUser = userByIp[i - 1];
				if (userId != currentUser.userId) {
					mssg +=
						'<tr><td>' +
						i +
						'</td><td>' +
						currentUser.userName +
						'</td><td>' +
						currentUser.mobile +
						'</td></tr>';
				}
			}

			mssg += '</table>';
		}
		mssg += '<div><br/></div>';

		if (userByPassword.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
			mssg +=
				"<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same PASSWORD</th><th>mobile</th></tr>";
			for (let i = 1, len = userByPassword.length + 1; i < len; i++) {
				let currentUser = userByPassword[i - 1];
				if (userId != currentUser.userId) {
					mssg +=
						'<tr><td>' +
						i +
						'</td><td>' +
						currentUser.userName +
						'</td><td>' +
						currentUser.mobile +
						'</td></tr>';
				}
			}
			mssg += '</table>';
		}

		if (userByDeviceId.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR) {
			mssg +=
				"<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same DEVICE ID</th><th>mobile</th></tr>";
			for (let i = 1, len = userByDeviceId.length + 1; i < len; i++) {
				let currentUser = userByDeviceId[i - 1];
				if (userId != currentUser.userId) {
					mssg +=
						'<tr><td>' +
						i +
						'</td><td>' +
						currentUser.userName +
						'</td><td>' +
						currentUser.mobile +
						'</td></tr>';
				}
			}
			mssg += '</table>';
		}

		// let specialTag = 'DUPLICATE_DEVICE';
		// if((userByPassword && userByPassword.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR)
		//     && (userByIp && userByIp.length >= constant.MAX_SIGNUP_ALLOWED_WITH_IB_CR)){
		//     specialTag = 'DUPLICATE_IP_PASSWORD';
		// }

		// let query = {
		//             userId: userId
		//         }
		// userSourceDao.update(query,{specialTag: specialTag});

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
				ip: ip,
			});

			if (addressObj.code == responseCode.SUCCESS) {
				return addressObj.data;
			}

			return {};
		} catch (error) {
			logger.error({
				err: error,
				stack: error.stack,
				methodName: 'checkIpBlock',
				fileName: path.basename(__filename),
			});
			return {};
		}
	}

	static async sendEmailOtp({
		email,
		source,
		resend = false,
		signupCode = '',
		otp,
		deviceId = '',
	}) {
		let response = utils.responseFormat();
		try {
			if (deviceId != '') {
				await this.validateDevice({ deviceId });
			}

			await this.validateEmail({ email });

			let code = utils.generateOtp();

			if (resend) {
				let { transactionToken, modified } =
					await rawQueriesDao.getTempEmailDetails(email);

				if (
					transactionToken &&
					transactionToken.length > 0 &&
					utils.timeDiff(modified) < constant.RESEND_OTP_TIME
				) {
					code = transactionToken;
				}
			}
			await rawQueriesDao.setTempEmailDetails({
				email,
				source,
				verified: 0,
				code,
			});

			if (!otp) {
				utils.post(SEND_EMAIL, {
					userId: 0,
					devName: constant.OTP_EMAIL_USER_ACTIVATION,
					email,
					templateData: {
						activationCode: code,
					},
				});
			}

			response.message = 'OTP has been sent to ' + utils.maskemail(email);
			return response;
		} catch (error) {
			console.log('error::::::::', error);
			if (Number(error.message)) {
				response.code = parseInt(error.message);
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
			let { transactionToken, verified, modified } =
				await rawQueriesDao.getTempEmailDetails(email);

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
				rawQueriesDao.setTempEmailDetails({
					email,
					verified: 1,
					source,
					code: transactionToken,
				});
			}
		} catch (error) {
			throw error;
		}
	}

	static async validateDevice({ deviceId }) {
		try {
			let params = {
				query: {
					deviceId,
				},
				attributes: ['userId'],
			};
			let response = await userDao.find(params);

			if (response.length > config.MAX_USER_REGISTER) {
				throw new Error(responseCode.MAX_USER_ALLOWED);
			}

			return;
		} catch (error) {
			throw error;
		}
	}
};

if (require.main === module) {
	(function () {
		console.log('seneca::::::::', seneca);
		seneca.push({ userId: 2429577 }, 'registration');
	})();
}
