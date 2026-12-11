'use strict';
const {
	userDao,
	userProfileDao,
	mobileVerificationDao,
	rawQueriesDao,
} = require('../dao-manager');
const config = require('../../../bin/config');
const Validator = require('../../utils/validator');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const constant = require('../../utils/constants');
const { logger } = require('../../utils/logger');
const communication = require('../../utils/communication');
const path = require('path');
const moment = require('moment');

module.exports = class ForgotPasswordService {
	static async sendOtp({
		userId,
		platform,
		source,
		resend,
		attemptLeft = -1,
		domainKey = 'igame.com',
		networkId,
		appCode,
	}) {
		let responseObject = {
			code: responseCode.USER_NOT_FOUND,
			data: {},
			message: '',
		};
		try {
			let userDetails = await rawQueriesDao.getUserData({
				userId,
			});
			if (!userDetails || Object.keys(userDetails).length === 0) {
				responseObject = Util.response(responseCode.USER_NOT_FOUND, {});
				return responseObject;
			}
			if (userDetails?.status === 'blocked') {
				responseObject.code = responseCode.BLOCK;
				return responseObject;
			}
			networkId = userDetails?.networkId || userDetails?.nid;

			let token = userDetails.activationCode;

			// error if try to resend before time
			if (resend) {
				if (
					Util.timeDiff(
						Util.treatAsLocal(userDetails?.modifiedOn),
						false,
						true
					) < constant.OTP_RESEND_TIME_SEC
				) {
					responseObject = Util.response(
						responseCode.INVALID_RESEND_OTP_REQUEST,
						{}
					);
					return responseObject;
				}
				token = Util.random();
				userDao.update(
					{
						userId,
					},
					{
						activationCode: token,
					}
				);
			} else if (
				Util.timeDiff(userDetails?.modifiedOn) >
				constant.RESEND_OTP_TIME
			) {
				token = Util.random();
				userDao.update(
					{
						userId,
					},
					{
						activationCode: token,
					}
				);
			}
			if (!userDetails?.mobile) {
						responseObject = Util.response(
							responseCode.MOBILE_EMPTY,
							{}
						);
						return responseObject;
					}
					let params = {
						userId: parseInt(userId),
						devName: constant.IGAME,
						networkId,

						//     mobile: userDetails.mobile,
						templateData: {
							code: token,
							source: domainKey || constant.IGAME,
							appCode: appCode,
						},
					};
					console.log('params :::: ', params);
					// by kedar
					await Util.sendOtpSms(params);
					// by kedar
					responseObject.message =
						'OTP has been sent to ' +
						Util.maskMobile(userDetails.mobile);
					// responseObject.message = `OTP has been sent to <br><b>${Util.maskMobile(userDetails.mobile)}</b>`;
					if (userDetails?.email) {
						// responseObject = Util.response(
						// 	responseCode.EMAIL_EMPTY,
						// 	{}
						// );
						Util.post(constant.SEND_EMAIL, {
							userId: parseInt(userId),
							devName: constant.OTP_EMAIL_USER_ACTIVATION,
							//  email: userDetails.email,
							templateData: {
								activationCode: String(token),
							},
						});
						responseObject.message +=
							' and ' +
							Util.maskemail(userDetails.email);
						// return responseObject;
					}

					
					// responseObject.message = `OTP has been sent to <br><b>${Util.maskMobile(userDetails.email)}</b>`;
				
			
			responseObject.code = responseCode.SUCCESS;
			responseObject.data.otpExpireTime = constant.RESEND_OTP_TIME;
			responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
			responseObject.data.attemptLeft = attemptLeft;
			responseObject.data.userId = userDetails.userId;
			responseObject.data.userName = userDetails.userName;
			if (attemptLeft == 0) {
				responseObject.message =
					responseMessage[responseCode.MAX_REDEND_EXCEED];
			}
		} catch (error) {
			console.log('Error :: ', error);
			logger.error({
				error: error,
				message: error.message,
				methodName: 'sendOtp',
				fileName: path.basename(__filename),
			});
			throw error;
		}
		return responseObject;
	}

	static async loginSendOtp({
		user,
		resend,
		attemptLeft,
		domainKey = 'igame.com',
	}) {
		let responseObject = {
			code: responseCode.USER_NOT_FOUND,
			data: {},
			message: '',
			appCode,
		};

		try {
			let userData = Util.getUserDataType(user);
			userData.nid = 0;
			let userDetails = (await rawQueriesDao.getUserData(userData)) || {};
			if (Object.entries(userDetails).length) {
				if (userDetails.mobile == '') {
					responseObject.code = responseCode.MOBILE_NOT_EXISTS;
					responseObject.message =
						responseMessage[responseCode.MOBILE_NOT_EXISTS];
				} else if (userDetails.status === 'blocked') {
					responseObject.code = responseCode.BLOCK;
					responseObject.message =
						responseMessage[responseCode.BLOCK];
				} else {
					let token = userDetails.activationCode;
					if (Validator.isValidMobile(userDetails.mobile)) {
						if (
							resend == false ||
							Util.timeDiff(userDetails.modifiedOn) >
								constant.RESEND_OTP_TIME
						) {
							token = Util.random();
							userDao.update(
								{
									userId: userDetails.userId,
								},
								{
									activationCode: token,
								}
							);
						}
						appCode = token || appCode;
						Util.post(constant.SEND_SMS, {
							userId: parseInt(userDetails.userId),
							devName: constant.IGAME,
							//     mobile: userDetails.mobile,
							templateData: {
								code: token,
								source: domainKey || constant.IGAME,
								appCode: appCode,
							},
						});
						responseObject.message =
							'OTP has been sent to ' +
							Util.maskMobile(userDetails.mobile);
						// responseObject.message = `OTP has been sent to <br><b>${Util.maskMobile(userDetails.mobile)}</b>`;
						responseObject.code = responseCode.SUCCESS;
						responseObject.data.userId = userDetails.userId;
						responseObject.data.otpExpireTime =
							constant.RESEND_OTP_TIME;
							responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
						responseObject.data.attemptLeft = attemptLeft;
						if (attemptLeft == 0) {
							responseObject.message =
								responseMessage[responseCode.MAX_REDEND_EXCEED];
						}
					}
				}
			}
		} catch (error) {
			throw error;
		}
		return responseObject;
	}

	static async verifyOtp({ userId, code, platform, attemptLeft = -1 }) {
		let responseObject = {
			code: responseCode.USER_NOT_FOUND,
			data: {},
			message: '',
		};
		try {
			let userDetails =
				(await rawQueriesDao.getUserData({
					userId,
				})) || {};
			if (Object.entries(userDetails).length !== 0) {
				responseObject.code = responseCode.SUCCESS;
				responseObject.havePassword =
					userDetails?.hasTempPass == '1' ? false : true;
				if (userDetails.activationCode != code) {
					responseObject.code = responseCode.INVALID_OTP;
					responseObject.message =
						responseMessage[responseCode.INVALID_OTP];
					if (attemptLeft != -1) {
						responseObject.data.attemptLeft = attemptLeft;
						responseObject.message +=
							attemptLeft +
							responseMessage[responseCode.ATTEMPT_REMAIING];
					}
				} 
				// By kedar commenting for now
				// else if (
				// 	Util.timeDiff(userDetails.modifiedOn) >
				// 	constant.RESEND_OTP_TIME
				// ) {
				// 	console.log(2222222)

				// 	responseObject.code = responseCode.OTP_EXPIRED;
				// }
				// By kedar commenting for now
			}

			if (responseObject.code === responseCode.SUCCESS) {
				let result = await this.updateEmailOtp(userId);
				responseObject.data = {
					systemCode: result,
					userId,
				};
			}
		} catch (error) {
			throw error;
		}
		return responseObject;
	}

	static async updatePassword({ userId, newPassword, code }) {
		let responseObject = {
			code: responseCode.INVALID_OTP,
			data: {},
			message: '',
		};
		try {
			let userDetails = await userDao.findOne({
				userId: userId,
				activationCode: code,
			});
			if (userDetails) {
				const modifiedOn = moment().format('YYYY-MM-DD HH:mm:ss.SSS');
				await userDao.update(
					{
						userId,
					},
					{
						password: newPassword,
						hasTempPass: '0',
						activationCode: Util.random(),
						modified_on: modifiedOn
					}
				);
				responseObject.code = responseCode.SUCCESS;
				// By Kedar
				await Util.sendEventSms({
					userId,
					type:constant.MESSAGE_VARIANTS.sms_types.updatePassword
				})
				//By Kedar
				// responseObject.message= "Password changed successfully.";
				responseObject.message = 'Password successfully changed.';
				
			}
			return responseObject;
		} catch (error) {
			console.log(error,3333333)
			throw error;
		}
	}

	static async detectUser({ user, networkId }) {
		let responseObject = {
			code: responseCode.USER_NOT_FOUND,
			data: {},
			message: '',
		};
		try {
			let userData = Util.getUserDataType(user);
			userData.nid = networkId || 0;
			let userDetails = (await rawQueriesDao.getUserData(userData)) || {};
			if (!userDetails) {
				responseObject.code = responseCode.USER_NOT_FOUND;
			} else {
				if (Object.entries(userDetails).length !== 0) {
					responseObject.data = {
						userId: userDetails.userId,
						userName: userDetails.userName,
					};
					if (
						userDetails &&
						userDetails.email &&
						Validator.isValidEmail(userDetails.email)
					) {
						responseObject.data.email =
							'Send OTP on: ' + Util.maskemail(userDetails.email);
					}
					if (
						userDetails &&
						userDetails.mobile &&
						Validator.isValidMobile(userDetails.mobile)
					) {
						responseObject.data.mobile =
							'Send OTP on: ' +
							Util.maskMobile(userDetails.mobile);
					}
					responseObject.code = responseCode.SUCCESS;
				}
			}
		} catch (error) {
			throw error;
		}
		return responseObject;
	}

	static async updateEmailOtp(userId) {
		let activationCode = Util.random();
		await userDao.update(
			{
				userId,
			},
			{
				activationCode: activationCode,
			}
		);
		return activationCode;
	}
};
