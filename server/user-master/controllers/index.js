'use strict';
const getAllState = require('./all-state-controller');
const checkMobileExists = require('./check-moblie-exists-controller');
const checkUsernameExists = require('./check-username-exists-controller');
const checkEmailExists = require('./check-email-exists-controller');
const userLogin = require('./user-login-controller');
const sendEmailverification = require('./send-email-verification-code-controller');
const checkEmailverificationCode = require('./check-email-verification-code-controller');
const sendMobileOtp = require('./send-mobile-otp-controller');
const verifyMobileOtp = require('./check-mobile-verification-code-controller');
const userProfile = require('./user-profile-controller');
const changePassword = require('./change-password-controller');
const setPassword = require('./set-password-controller');
const detectUser = require('./detect-user-controller');
const forgotPasswordSendOtp = require('./forgot-password-send-otp-controller');
const forgotPasswordVerifyOtp = require('./forgot-password-verify-otp-controller');
const forgotPasswordChange = require('./forgot-password-change-password');
const documentUpload = require('./document-upload-controller');
const getUserProfile = require('./get-user-profile-controller');
const getUserProfileNew = require('./get-user-profile-new-controller');
const getUserGeneralInfo = require('./get-user-general-info-controller');
const getUserProfileForCommunication = require('./get-user-profile-communication-controller');
const setUserGeneralInfo = require('./set-user-general-info-controller');
const getRedeemInfo = require('./user-redeem-full-details-controller');
const adminLogin = require('./admin-login-controller');
const adminLogout = require('./admin-logout-controller');
const sfsLogin = require('./sfs-login-controller');
const webLogin = require('./web-login-controller');
const adminModule = require('./admin-module-controller');
const userRegistration = require('./user-registration-controller');
const updateUserName = require('./update-username-controller');
const loginWithOtp = require('./login-otp-controller');
const sendOtpLogin = require('./send-login-otp-controller');
const loginSendOtp = require('./login-send-otp-controller');
const verifyLoginOtp = require('./verify-login-otp-controller');
const sendRegistrationOtp = require('./registration-send-otp-controller');
const sendFreeRollRegistrationOtp = require('./registration-freeroll-send-otp-controller');
const getUserProfileForUser = require('./get-user-profile-for-user-controller');
const confirmRegistrationOtp = require('./registration-otp-check-controller');
const geoBlocking = require('./geo-ip-blocking-controller');
const searchUserId = require('./search-userId-controller');
const userLogout = require('./user-logout-controller');
const raiseDispute = require('./raise-dispute-controller');
const getAdminInfo = require('./get-admin-info-controller');
const adminDetails = require('./admin-details');
const checkUserExists = require('./check-user-exists');
const updateFreerollStatus = require('./update-freeroll-user-status');
const getUsersStatus = require('./get-users-status');
const adminUserController = require('./admin-user-controller');
const updateUtmSource = require('./utm-source-update-controller');
const ozontel = require('./ozontel-controller');
const getUserProfileForKyc = require('./get-user-profile-for-kyc');
const thirdParty = require('./third-party-controller');
const getUserInfo = require('./get-user-info-controller');
const sendOtp = require('./send-otp-controller');
const sendMobileVerificationOtp = require('./send-mobile-verification-otp-controller');
const verifyMobileVerificationOtp = require('./verify-mobile-verification-otp-controller');
const sendEmailVerificationCode = require('./send-email-verification-otp-controller');
const verifyEmailVerificationOtp = require('./verify-Email-Verification-Otp-controller');
const updateProfileController = require('./updateProfileController');
const blockSettingsController = require('./toggle-block-settings-controller');
const mobileBlockController = require('./mobile-block-controller');
const { sendOtpToUser, verifyUserOtp } = require('./otp-controller');
const blockedDeviceIdController = require('./blocked-device-id-controller');
const blockedIpController = require('./blocked-ip-controller');
const blockSettingLogsController = require('./block-setting-logs-controller');
const updateSoucenameController = require('./update-sourcename-controller');
const getUserIdDataController = require('./get-user-id-data-controller');
const {
	deleteAccountRequest,
	deleteUserAccount,
} = require('./user-account-action-controller');
const { userRating, userRatingSkipCount } = require('./user-rating-controller');
const adminCrmUserController = require('./admin-crm-user-details-controller');
const userAutoLoginController = require('./user-auto-login-controller');
const dptSendEmailOtp = require('./dpt-send-email-otp-conftroller');
const dptUserRegistrationController = require('./dpt-user-registration-controller');
const userSignup = require('./user-signup-controller');
const usernameUpdate = require('./username-update-controller');
const validateCode = require('./validate-code-controller');
const { genericUserInfo } = require('./generic-user-details');
const screenNameUpdate = require('./screenname-update-controller');
const getScreenName = require("./screenname-get-controller");
module.exports = {
	adminModule,
	getAllState,
	checkMobileExists,
	checkUsernameExists,
	checkEmailExists,
	userLogin,
	sendEmailverification,
	checkEmailverificationCode,
	userProfile,
	changePassword,
	setPassword,
	sendMobileOtp,
	verifyMobileOtp,
	detectUser,
	forgotPasswordSendOtp,
	forgotPasswordVerifyOtp,
	forgotPasswordChange,
	documentUpload,
	getUserProfile,
	getUserGeneralInfo,
	setUserGeneralInfo,
	getRedeemInfo,
	adminLogin,
	sfsLogin,
	userRegistration,
	updateUserName,
	loginWithOtp,
	sendOtpLogin,
	loginSendOtp,
	verifyLoginOtp,
	sendRegistrationOtp,
	getUserProfileForUser,
	getUserProfileForCommunication,
	confirmRegistrationOtp,
	geoBlocking,
	userLogout,
	raiseDispute,
	adminLogout,
	getAdminInfo,
	adminDetails,
	searchUserId,
	webLogin,
	sendFreeRollRegistrationOtp,
	checkUserExists,
	updateFreerollStatus,
	getUsersStatus,
	adminUserController,
	updateUtmSource,
	ozontel,
	thirdParty,
	getUserInfo,
	getUserProfileForKyc,
	sendOtp,
	getUserProfileNew,
	sendMobileVerificationOtp,
	verifyMobileVerificationOtp,
	sendEmailVerificationCode,
	verifyEmailVerificationOtp,
	updateProfileController,
	mobileBlockController,
	sendOtpToUser,
	verifyUserOtp,
	blockSettingsController,
	blockedDeviceIdController,
	blockedIpController,
	blockSettingLogsController,
	updateSoucenameController,
	getUserIdDataController,
	deleteAccountRequest,
	deleteUserAccount,
	userRating,
	userRatingSkipCount,
	adminCrmUserController,
	userAutoLoginController,
	dptSendEmailOtp,
	dptUserRegistrationController,
	userSignup,
	usernameUpdate,
	validateCode,
	genericUserInfo,
	screenNameUpdate,
	getScreenName,
};
