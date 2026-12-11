'use strict';

const userServices = require('./user-services');
const MobileVerificationServices = require('./mobile-verification-services');
const checkEmailExistsServices = require('./check-email-exists-services');
const checkMobileExistsServices = require('./check-moblie-exists-services');
const checkUserNameExistsServices = require('./check-username-exists-services');
const sendEmailVerificationCodeServices = require('./send-email-verification-code-services');
const checkEmailVerificationCodeServices = require('./check-email-verification-code-services');
const sendMobileOtpCodeServices = require('./send-mobile-otp-services');
const checkMobileOtpCodeServices = require('./check-mobile-verification-code-services');
const forgotPasswordServices = require('./forgot-password-service');
const getUserProfileServices = require('./get-user-profile-services');
const documentUploadServices = require('./document-upload-services');
const changePasswordServices = require('./change-password-services');
const setPasswordServices = require('./set-password-service');
const updateUserProfileServices =
	require('./update-user-profile-services').userProfileUpdate;
const verifyMobileOtp =
	require('./update-user-profile-services').verifyMobileOtp;
const sendMobileOtp = require('./update-user-profile-services').sendMobileOtp;
const verifyEmailOtp = require('./update-user-profile-services').verifyEmailOtp;
const userGeneralInfoServices = require('./user-general-info-services');
const moduleServices = require('./module-services');
const registrationServices = require('./registration-services');
const searchUserIdService = require('./search-userId-service');
const logoutServices = require('./logout-services');
const raiseDisputeServices = require('./raise-dispute-services');
const adminLoginServices = require('./admin-login-services');
const adminLogoutServices = require('./admin-logout-services');
const adminDetailService = require('./admin-details-service');
const checkUserExistsService = require('./check-user-exist-service');
const userRestrictionCheckServices = require('./user_restriction_check_service');
const adminUserService = require('./admin-user-service');
const utmParametersServices = require('./utm-parameters-services');
const ozontelServices = require('./ozontel-services');
const thirdPartyServices = require('./third-party-api-services');
const loginServices = require('./login-services');
const updateProfile = require('./updateProfile');
const mobileBlockService = require('./mobile-block-service');
const OtpServices = require('./otp-services');
const deviceIpMasterService = require('./device-ip-master-service');
const UserAccountActionServices = require('./user-account-action-service');
const UserRatingServices = require('./user-rating-service');
const AdminCrmUserDetail = require('./admin-crm-user-details-service');
const nriRegistrationServices = require('./nri-registration-services');
const signupServices = require('./signup-services');
const GenericUserDetailService = require('./generic-user-detail-service');

module.exports = {
	userServices,
	loginServices,
	moduleServices,
	registrationServices,
	forgotPasswordServices,
	getUserProfileServices,
	documentUploadServices,
	changePasswordServices,
	setPasswordServices,
	userGeneralInfoServices,
	checkEmailExistsServices,
	updateUserProfileServices,
	sendMobileOtpCodeServices,
	checkMobileExistsServices,
	MobileVerificationServices,
	checkMobileOtpCodeServices,
	checkUserNameExistsServices,
	sendEmailVerificationCodeServices,
	checkEmailVerificationCodeServices,
	searchUserIdService,
	logoutServices,
	raiseDisputeServices,
	adminLoginServices,
	adminLogoutServices,
	adminDetailService,
	checkUserExistsService,
	userRestrictionCheckServices,
	adminUserService,
	utmParametersServices,
	ozontelServices,
	thirdPartyServices,
	sendMobileOtp,
	verifyMobileOtp,
	verifyEmailOtp,
	updateProfile,
	mobileBlockService,
	OtpServices,
	deviceIpMasterService,
	UserAccountActionServices,
	UserRatingServices,
	AdminCrmUserDetail,
	nriRegistrationServices,
	signupServices,
	GenericUserDetailService,
};
