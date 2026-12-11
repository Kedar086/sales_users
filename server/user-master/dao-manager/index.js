'use strict';
const userDocumentDao= require('./user-document-dao');
const documentTypeDao= require('./document-type-dao');
const userGeneralInfoDao= require('./user-general-info-dao');
const userProfileDao= require('./user-profile-dao');
const userAddressDao= require('./user-address-dao');
const userDao= require('./user-dao');
const mobileVerificationDao= require('./mobile-verification-dao');
const rawQueriesDao= require('./raw-queries-dao');
const userLoginHistoryMongoDao= require('./user-login-history-mongo-dao');
const userSourceDao = require('./user-source-dao');
const userSessionDao = require('./user-session-dao');
const utmParametersDao = require('./utm-parameters-dao');
const userBlockDao = require('./user-block-dao');
const freerollUsersDao = require('./freeroll-users-dao');
const userRestrictionCheck = require('./user-restriction-check-dao');
const userRestrictionLimitHistory = require('./user-restriction-limit-history-dao');
const networkUsersDao = require('./network-users-dao');
const userOtpVerificationDao = require('./user-otp-verification-dao');
const deviceMasterDao = require('./device-master-dao');
const deviceUserMappingDao = require('./device-user-mapping-dao');
const ipMasterDao = require('./ip-master-dao');
const deviceIpBlockSettingLogsDao = require('./device-ip-block-setting-logs-dao');
const userAccountActionDao = require('./user-account-action-dao');
const userRatingDao= require('./user-rating-dao');
const userRatingSkipDao= require('./user-rating-skip-dao');
const userAutoLoginHistoryDao = require("./user-auto-login-history-mongo-dao");
const userMasterDao = require('./user-master-mongo-dao');
const approverDao = require('./approverDao');

module.exports ={
    userDocumentDao,
    documentTypeDao,
    userGeneralInfoDao,
    userProfileDao,
    userAddressDao,
    userDao,
    mobileVerificationDao,
    rawQueriesDao,
    userSourceDao,
    userLoginHistoryMongoDao,
    userSessionDao,
    utmParametersDao,
    userBlockDao,
    freerollUsersDao,
    userRestrictionCheck,
    networkUsersDao,
    userRestrictionLimitHistory,
    userOtpVerificationDao,
    deviceMasterDao,
    deviceUserMappingDao,
    ipMasterDao,
    deviceIpBlockSettingLogsDao,
    userAccountActionDao,
    userRatingDao,
    userRatingSkipDao,
    userAutoLoginHistoryDao,
    userMasterDao,
    approverDao
};