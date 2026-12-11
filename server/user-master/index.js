'use strict';
/**
 * Created by lalit on 20/5/19.
 */

const express = require('express');
const routes = express.Router();
const controller = require('./controllers');

const validate = require('./requests');
const middleware = require('../middleware');
const geoBlocking = require('../utils/geo-blocking').checkIPGeoBloacking;

routes.get(
	'/user/exists',
	middleware.validateServerAuthentication,
	controller.checkUserExists
);
routes.get(
	'/email/exists',
	validate.emailExists,
	middleware.checkLiveUser,
	controller.checkEmailExists
);
// Email Verification API
routes.post(
	'/email/send-otp',
	middleware.validateUserToken,
	validate.sendEmailVerificationCode,
	middleware.restrictionCheck({ action: 'EMAIL_SEND_OTP', isUpdate: true }),
	controller.sendEmailverification
);
routes.post(
	'/email/confirm-otp',
	middleware.validateUserToken,
	validate.emailVerificationCode,
	middleware.restrictionCheck({
		action: 'EMAIL_VERIFY_OTP',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.checkEmailverificationCode
);
// Mobile Verification API
routes.post(
	'/mobile/send-otp',
	middleware.validateUserToken,
	validate.sendMobileOtp,
	middleware.restrictionCheck({ action: 'MOBILE_SEND_OTP', isUpdate: true }),
	controller.sendMobileOtp
);
routes.post(
	'/mobile/confirm-otp',
	middleware.validateUserToken,
	validate.mobileVerificationCode,
	middleware.restrictionCheck({
		action: 'MOBILE_VERIFY_OTP',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.verifyMobileOtp
);

routes.post(
	'/forgot-password/detect-user',
	validate.forgotPasswordFirstStep,
	//middleware.auditTrailLogs({activityType: 'FORGOT_PASSWORD_DETECT'}),
	middleware.restrictionCheck({
		action: 'FORGOT_PASSWORD_VERIFY_OTP',
		isUpdate: false,
	}),
	middleware.checkLiveUser,
	controller.detectUser
);

routes.post(
	'/forgot-password/send-otp',
	validate.forgotPasswordSendOtp,
	//middleware.auditTrailLogs({activityType: 'FORGOT_PASSWORD_SEND_OTP'}),
	middleware.restrictionCheck({
		action: 'FORGOT_PASSWORD_SEND_OTP',
		isUpdate: true,
	}),
	controller.forgotPasswordSendOtp
);

routes.post(
	'/forgot-password/verify-otp',
	validate.forgotPasswordVerifyOtp,
	//middleware.auditTrailLogs({activityType: 'FORGOT_PASSWORD_VERIFY_OTP'}),
	middleware.restrictionCheck({
		action: 'FORGOT_PASSWORD_VERIFY_OTP',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.forgotPasswordVerifyOtp
);

routes.post(
	'/forgot-password/change',
	validate.forgotPasswordChange,
	//middleware.auditTrailLogs({activityType: 'FORGOT_PASSWORD_CHANGE'}),
	controller.forgotPasswordChange
);

routes.post(
	'/login',
	validate.userLogin, //middleware.auditTrailLogs({activityType: 'LOGIN'}),
	middleware.checkLiveUser,
	controller.userLogin
);
routes.post(
	'/login-v2',
	validate.userLogin, //middleware.auditTrailLogs({activityType: 'LOGIN'}),
	middleware.checkLiveUser,
	controller.userLogin
);
routes.post('/admin/login', validate.adminLogin, controller.adminLogin);
routes.post('/sfs/login', validate.sfsLogin, controller.sfsLogin);
routes.post('/web/login', validate.webLogin, controller.webLogin);
routes.get(
	'/auto/login',
	middleware.validateUserToken,
	validate.autoLoginRequest,
	controller.userAutoLoginController
);

routes.post(
	'/updateFreeRollStatus',
	middleware.validateServerAuthentication,
	controller.updateFreerollStatus
);
// Login with OTP
routes.post(
	'/login/otp',
	validate.loginWithOtp,
	//middleware.auditTrailLogs({activityType: 'LOGIN_OTP'}),
	middleware.restrictionCheck({ action: 'LOGIN_SEND_OTP', isUpdate: false }),
	controller.loginWithOtp
);

routes.post(
	'/login/sendOtp',
	validate.forgotPasswordSendOtp,
	middleware.restrictionCheck({ action: 'LOGIN_SEND_OTP', isUpdate: true }),
	//middleware.auditTrailLogs({activityType: 'LOGIN_SEND_OTP'}),
	controller.sendOtpLogin
);

routes.post(
	'/sendOtp',
	validate.sendOtpRequest,
	middleware.restrictionCheck({ action: 'SEND_OTP', isUpdate: true }),
	controller.sendOtp
);
// Below API has the combined behavior of /login/otp & /login/sendOtp
routes.post(
	'/login/send-otp',
	validate.loginSendOtp,
	middleware.restrictionCheck({ action: 'LOGIN_SEND_OTP', isUpdate: true }),
	controller.loginSendOtp
);

routes.post(
	'/login/verifyOtp',
	validate.verifyLoginOtp,
	//middleware.auditTrailLogs({activityType: 'LOGIN_VERIFY_OTP'}),
	controller.userLogin
);
// 
routes.post(
	'/login/verifyOtp-V2',
	validate.verifyLoginOtp,
	//middleware.auditTrailLogs({activityType: 'LOGIN_VERIFY_OTP'}),
	controller.userLogin
);

routes.get('/admin/module', validate.adminModule, controller.adminModule);

routes.get(
	'/mobile/exists',
	validate.mobileExists,
	middleware.checkLiveUser,
	controller.checkMobileExists
);
routes.get(
	'/username/exists',
	validate.usernameExists,
	middleware.checkLiveUser,
	controller.checkUsernameExists
);
routes.post(
	'/username/update',
	middleware.validateUserToken,
	validate.updateUsername,
	controller.updateUserName
);
routes.post(
	'/username/update/freeroll',
	middleware.validateServerAuthentication,
	validate.updateUsername,
	controller.updateUserName
);
routes.get('/state', controller.getAllState);

routes.get(
	'/profile',
	middleware.validateUserToken,
	validate.userProfile,
	controller.getUserProfile
);
routes.get(
	'/profileNew',
	middleware.validateUserToken,
	validate.userProfile,
	controller.getUserProfileNew
);
routes.get(
	'/freshDeskUserProfile',
	middleware.validateServerAuthentication,
	validate.userProfile,
	controller.getUserProfileNew
);
routes.get(
	'/userProfile',
	middleware.validateServerAuthentication,
	validate.userProfile,
	controller.getUserProfileNew
);
routes.post(
	'/profile',
	middleware.validateUserToken,
	validate.userProfileUpdate,
	controller.userProfile
);
routes.post(
	'/profile/update',
	middleware.validateUserToken,
	validate.userProfileUpdate,
	controller.userProfile
);
routes.post(
	'/network/profile',
	middleware.validateServerAuthentication,
	validate.userProfileUpdate,
	controller.userProfile
);
routes.post(
	'/profile/freeroll',
	middleware.validateServerAuthentication,
	validate.userProfileUpdate,
	controller.userProfile
);

routes.post(
	'/changePassword',
	middleware.validateUserToken,
	validate.changePassword,
	controller.changePassword
);

routes.post(
	'/set-password',
	middleware.validateUserToken,
	validate.setPassword,
	controller.setPassword
);

routes.get(
	'/general/info',
	middleware.validateServerAuthentication,
	validate.getUserGeneralInfo,
	controller.getUserGeneralInfo
);
routes.post(
	'/general/info',
	middleware.validateServerAuthentication,
	validate.setUserGeneralInfo,
	controller.setUserGeneralInfo
);

routes.get(
	'/profile/info',
	middleware.validateServerAuthentication,
	validate.userProfile,
	controller.getRedeemInfo
); // for internal use only

routes.get(
	'/profile/info/communication',
	middleware.validateServerAuthentication,
	validate.userProfile,
	controller.getUserProfileForCommunication
);
routes.get(
	'/kyc/userInfo',
	middleware.validateGaussToken,
	validate.userProfile,
	controller.getUserProfileForKyc
); // for internal use only
routes.get(
	'/profile/info/user',
	middleware.validateServerAuthentication,
	validate.userProfile,
	controller.getUserProfileForUser
); // for internal use only

routes.get(
	'/register/check-otp',
	validate.verifyRegistrationOtp,
	controller.confirmRegistrationOtp
); //For legacy flow
routes.post(
	'/register/freeroll/send-otp',
	validate.sendFreeRollRegistrationOtp,
	middleware.checkLiveUser,
	controller.sendFreeRollRegistrationOtp
);
routes.post(
	'/register/send-otp',
	validate.sendRegistrationOtp,
	//middleware.auditTrailLogs({activityType: 'REGISTER_SEND_OTP'}),
	middleware.restrictionCheck({
		action: 'REGISTER_SEND_OTP',
		isUpdate: true,
	}),
	controller.sendRegistrationOtp
);
routes.post(
	'/register',
	validate.userRegister,
	//middleware.auditTrailLogs({activityType: 'REGISTER_USER'}),
	middleware.restrictionCheck({
		action: 'REGISTER',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	middleware.checkLiveUser,
	controller.userRegistration
);

routes.post(
	'/signup',
	validate.userRegister,
	middleware.restrictionCheck({
		action: 'REGISTER',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.userSignup
);

routes.get('/user/getUserId', validate.searchUserId, controller.searchUserId);
routes.post(
	'/getUserId/admin',
	middleware.validateAdminToken,
	validate.searchUserId,
	controller.searchUserId
);
routes.post('/logout', controller.userLogout);
routes.get('/raisedispute', middleware.decodeWebToken, controller.raiseDispute);
routes.get(
	'/raisedispute2',
	middleware.decodeWebToken,
	controller.raiseDispute
);

//routes.post('/admin/logout',  controller.adminLogout);

routes.get(
	'/admin/info',
	middleware.validateServerAuthentication,
	controller.getAdminInfo
); // for internal use only
routes.post(
	'/admin/update',
	middleware.validateServerAuthentication,
	controller.adminDetails.updateAdminStatus
);
routes.get(
	'/admin/list',
	middleware.validateServerAuthentication,
	controller.adminDetails.getAdminList
);
routes.get(
	'/admin/username',
	middleware.validateAdminToken,
	middleware.getApiCachedData({ cacheTime: 1000 }),
	controller.adminDetails.getAllAdminList
);
routes.post('/getUsersStatus', controller.getUsersStatus);

routes.post(
	'/crm/user/profile',
	middleware.validateAdminToken,
	validate.adminUserDetail,
	controller.adminUserController.getUserDetail
);
routes.get(
	'/crm/search/user',
	controller.adminUserController.getIdenticalUserName
);
routes.post(
	'/utmsource/update',
	middleware.validateServerAuthentication,
	controller.updateUtmSource
);

routes.post(
	'/ozontel',
	middleware.validateServerAuthentication,
	controller.ozontel
);

routes.get('/geo/blocking', geoBlocking);
routes.get('/network', controller.thirdParty);
routes.get(
	'/info',
	middleware.validateServerAuthentication,
	controller.getUserInfo
);

routes.post(
	'/sendMobileOtp',
	middleware.validateUserToken,
	validate.sendMobileVerificationOtp,
	middleware.restrictionCheck({ action: 'MOBILE_SEND_OTP', isUpdate: true }),
	controller.sendMobileVerificationOtp
);

routes.post(
	'/verifyMobileOtp',
	middleware.validateUserToken,
	validate.verfiyMobileVerificationOtp,
	middleware.restrictionCheck({
		action: 'MOBILE_VERIFY_OTP',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.verifyMobileVerificationOtp
);

routes.get(
	'/profile_details',
	middleware.validateServerAuthentication,
	controller.adminUserController.getUserProfileDetail
);

routes.post(
	'/sendEmailOtp',
	middleware.validateUserToken,
	validate.sendEmailVerificationCode,
	middleware.restrictionCheck({ action: 'EMAIL_SEND_OTP', isUpdate: true }),
	controller.sendEmailVerificationCode
);

routes.post(
	'/verifyEmailOtp',
	middleware.validateUserToken,
	validate.verfiyEmailVerificationOtp,
	middleware.restrictionCheck({
		action: 'EMAIL_VERIFY_OTP',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	controller.verifyEmailVerificationOtp
);

routes.post(
	'/updateprofile',
	middleware.validateServerAuthentication,
	validate.profileUpdateValidation,
	controller.updateProfileController
);
routes.get(
	'/network/check_mobile_status',
	middleware.validateServerAuthentication,
	controller.mobileBlockController
);
routes.post(
	'/login/deviceId/settings',
	middleware.validateAdminToken,
	validate.toggleDeviceIdBlockSettingsRequest,
	controller.blockSettingsController
);
routes.post(
	'/login/ip/settings',
	middleware.validateAdminToken,
	validate.toggleIpBlockSettingsRequest,
	controller.blockSettingsController
);
routes.get(
	'/login/blockedDeviceIds',
	middleware.validateAdminToken,
	validate.blockedDeviceIdsRequest,
	controller.blockedDeviceIdController
);
routes.get(
	'/login/blockedIps',
	middleware.validateAdminToken,
	validate.blockedIpsRequest,
	controller.blockedIpController
);
routes.get(
	'/login/ip/blockLogs',
	middleware.validateAdminToken,
	validate.ipBlockLogsRequest,
	controller.blockSettingLogsController
);
routes.get(
	'/login/deviceId/blockLogs',
	middleware.validateAdminToken,
	validate.deviceIdBlockLogs,
	controller.blockSettingLogsController
);

routes.post(
	'/update/sourcename',
	middleware.validateServerAuthentication,
	validate.sourceNameUpdateValidation,
	controller.updateSoucenameController
);
routes.post(
	'/getUserIdData',
	middleware.validateServerAuthentication,
	validate.getUserIdData,
	controller.getUserIdDataController
);

routes.post(
	'/responsibleGaming/sendOtp',
	middleware.validateUserToken,
	validate.rgSendOtpRequest,
	middleware.restrictionCheck({ action: 'RG_SEND_OTP', isUpdate: true }),
	controller.sendOtpToUser
);
routes.post(
	'/responsibleGaming/verifyOtp',
	middleware.validateUserToken,
	validate.rgVerifyOtpRequest,
	controller.verifyUserOtp
);

routes.post(
	'/commonModule/sendOtp',
	middleware.validateUserToken,
	validate.commonSendOtpRequest,
	middleware.restrictionCheck({ action: 'COMMON_SEND_OTP', isUpdate: true }),
	controller.sendOtpToUser
);
routes.post(
	'/commonModule/verifyOtp',
	middleware.validateUserToken,
	validate.commonVerifyOtpRequest,
	controller.verifyUserOtp
);

routes.post(
	'/deleteAccount/request',
	validate.deleteAccountRequest,
	controller.deleteAccountRequest
);
routes.get(
	'/deleteAccount/deleteUserAccount',
	middleware.validateServerAuthentication,
	controller.deleteUserAccount
);

routes.post(
	'/nps/rating',
	middleware.validateUserToken,
	validate.userRatingRequest,
	controller.userRating
);
routes.post(
	'/nps/skip',
	middleware.validateUserToken,
	validate.userRatingSkipRequest,
	controller.userRatingSkipCount
);
routes.get(
	'/ameyo/profile_details',
	middleware.validateServerAuthentication,
	controller.adminCrmUserController.getCrmUserDetail
);
routes.get(
	'/ameyo/profile_for_cron',
	middleware.validateServerAuthentication,
	controller.adminCrmUserController.getCrmCronDetail
);
routes.post(
	'/ameyo/profile_for_cron',
	middleware.validateServerAuthentication,
	controller.adminCrmUserController.postCrmCronDetail
);
routes.get(
	'/ameyo/profile_by_mobile',
	middleware.validateServerAuthentication,
	controller.adminCrmUserController.getCrmMobileDetail
);

routes.post(
	'/generic/user_details',
	middleware.validateServerAuthentication,
	controller.genericUserInfo
);

routes.post(
	'/dptSendEmailOtp',
	validate.dptSendOTPRequest,
	middleware.restrictionCheck({ action: 'SEND_OTP', isUpdate: true }),
	controller.dptSendEmailOtp
);

routes.post(
	'/dptUserRegister',
	validate.dptRegisterRequest,
	//middleware.auditTrailLogs({activityType: 'REGISTER_USER'}),
	middleware.restrictionCheck({
		action: 'REGISTER',
		isUpdate: true,
		isSucessUpdate: true,
	}),
	middleware.checkLiveUser,
	controller.dptUserRegistrationController
);

routes.post(
	'/usernameUpdate',
	middleware.validateUserToken,
	validate.updateUsername,
	controller.usernameUpdate
);

/** Screen-Name Update route */
routes.post(
	'/screenNameUpdate',
	middleware.validateUserToken,
	validate.updateScreenName,
	controller.screenNameUpdate
);

routes.get(
	'/screenName',
	middleware.validateUserToken,
	validate.screenNameGet,
	controller.getScreenName,
);

routes.get(
	'/validateCode',
	validate.validateCodeRequest,
	controller.validateCode
);

// routes.all("/network", function (req, res, next) {
//     console.log("body  ",req.body);
//     console.log("query  ",req.query);
//     res.json({st : -1,err : 'invalid token'});
// });

module.exports = routes;
