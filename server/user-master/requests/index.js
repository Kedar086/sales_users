'use strict';

const changePassword = require('./change-password-request');
const setPassword = require('./set-password-request');
const emailExists = require('./check-email-exists-request');
const mobileExists = require('./check-moblie-exists-request');
const emailVerificationCode = require('./check-email-verification-code-request');
const mobileVerificationCode = require('./check-mobile-verification-code-request');
const usernameExists = require('./check-username-exists-request');
const forgotPasswordChange = require('./forgot-password-change-password-request');
const forgotPasswordFirstStep = require('./forgot-password-first-step-request');
const forgotPasswordSendOtp = require('./forgot-password-send-otp-request');
const loginSendOtp = require('./user-login-send-otp-request');
const forgotPasswordVerifyOtp = require('./forgot-password-verify-otp-request');
const sendEmailVerificationCode = require('./send-email-verification-code-request');
const sendMobileOtp = require('./send-mobile-otp-request');
const userLogin = require('./user-login-request');
const userProfile = require('./user-profile-request');
const userProfileUpdate = require('./user-profile-update-request');
const documentUpload = require('./document-upload-request');
const getUserGeneralInfo = require('./get-user-general-info-request');
const setUserGeneralInfo = require('./set-user-general-info-request');
const getRedeemInfo = require('./user-redeem-info-request');
const adminLogin = require('./admin-login-request');
const sfsLogin = require('./sfs-login-request');
const webLogin = require('./web-login-request');
const adminModule = require('./admin-module-request');
const userRegister = require('./user-register-request');
const updateUsername = require('./update-username-request');
const sendOtp = require('./login-send-otp-request');
const loginWithOtp = require('./login-otp-request');
const verifyLoginOtp = require('./login-verify-otp-request');
const sendRegistrationOtp = require('./registration-send-otp-request');
const sendFreeRollRegistrationOtp = require('./registration-freeroll-send-otp-request');
const verifyRegistrationOtp = require('./check-registration-otp');
const searchUserId = require('./search-userId-request');
const sendMobileVerificationOtp = require('./send-mobile-verification-otp-request');
const verfiyMobileVerificationOtp = require('./verify-mobile-verification-code-request');
const verfiyEmailVerificationOtp = require('./verify-email-verification-code-request');

const userProfileDetails = require('./user-profile-details-request');
const profileUpdateValidation = require('./profile-update-validation');
const sendOtpRequest = require('./send-otp-request');
const rgSendOtpRequest = require('./rg-send-otp-request');
const rgVerifyOtpRequest = require('./rg-verify-otp-request');
const toggleDeviceIdBlockSettingsRequest = require('./toggle-device-id-block-settings-request');
const toggleIpBlockSettingsRequest = require('./toggle-ip-block-settings-request');
const sourceNameUpdateValidation = require('./sourcename-Update-validation');
const commonSendOtpRequest = require('./common-send-otp-request');
const commonVerifyOtpRequest = require('./common-verify-otp-request');
const userRatingRequest = require('./user-rating-request');
const userRatingSkipRequest = require('./user-rating-skip-request');
const validateCodeRequest = require('./validate-code-request');

const { adminUserDetail } = require('./admin-user-request');
const blockedDeviceIdsRequest = require('./blocked-device-ids-request');
const blockedIpsRequest = require('./blocked-ips-request');
const ipBlockLogsRequest = require('./ip-block-logs-request');
const deviceIdBlockLogs = require('./device-id-block-logs');
const getUserIdData = require('./get-user-id-data-request');
const deleteAccountRequest = require('./delete-account-request');
const autoLoginRequest = require('./auto-login-request');
const dptSendOTPRequest = require('./dpt-send-email-code-request');
const dptRegisterRequest = require('./dpt-register-request');
const updateScreenName = require('./update-screenname-request');
const screenNameGet = require("./screenname-get-request");
module.exports = {
	adminModule,
	changePassword,
	setPassword,
	emailExists,
	emailVerificationCode,
	mobileVerificationCode,
	mobileExists,
	usernameExists,
	forgotPasswordChange,
	forgotPasswordFirstStep,
	forgotPasswordSendOtp,
	loginSendOtp,
	forgotPasswordVerifyOtp,
	sendEmailVerificationCode,
	sendMobileOtp,
	userLogin,
	userProfile,
	userProfileUpdate,
	documentUpload,
	getUserGeneralInfo,
	setUserGeneralInfo,
	getRedeemInfo,
	adminLogin,
	sfsLogin,
	userRegister,
	updateUsername,
	sendOtp,
	loginWithOtp,
	verifyLoginOtp,
	sendRegistrationOtp,
	verifyRegistrationOtp,
	searchUserId,
	webLogin,
	sendFreeRollRegistrationOtp,
	adminUserDetail,
	verfiyMobileVerificationOtp,
	sendMobileVerificationOtp,
	userProfileDetails,
	verfiyEmailVerificationOtp,
	profileUpdateValidation,
	sendOtpRequest,
	rgSendOtpRequest,
	rgVerifyOtpRequest,
	toggleDeviceIdBlockSettingsRequest,
	toggleIpBlockSettingsRequest,
	blockedDeviceIdsRequest,
	blockedIpsRequest,
	ipBlockLogsRequest,
	deviceIdBlockLogs,
	sourceNameUpdateValidation,
	getUserIdData,
	commonSendOtpRequest,
	commonVerifyOtpRequest,
	deleteAccountRequest,
	autoLoginRequest,
	dptSendOTPRequest,
	dptRegisterRequest,
	userRatingRequest,
	userRatingSkipRequest,
	validateCodeRequest,
	updateScreenName,
	screenNameGet,
};
