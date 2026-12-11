'use strict';
const userProfile = require('./cp_user_profile');
const user = require('./cp_user');
const userLoginInfo = require('./cp_user_login_info');
const userAddress = require('./cp_user_address');
const mobileVerification = require('./cp_mobile_verification');
const documentType = require('./cp_document_type');
const userLoginHistory = require('./user_login_history');
const userInfoMongo = require('./user_info');
const userDocument = require('./cp_user_document');
const userGeneralInfo = require('./cp_user_general_info');
const userSource = require('./cp_user_source');
const utmParameters = require('./cp_utm_parameters');
const userBlock = require('./cp_user_block');
const userRestrcitionCheck = require('./user_restricition_check');
const userRestrcitionLimit = require('./user_restricition_limit_history');
const networkUsers = require('./cp_network_users');
const deviceMaster = require('./device_master');
const deviceUserMapping = require('./device_user_mapping');
const ipMaster = require('./ip_master');
const deviceIpBlockSettingLog = require('./device_ip_block_setting_logs');
const userAccountAction = require('./cp_user_account_action');
const userNpsRating=require('./cp_user_nps_rating');
const userNpskipCount= require('./cp_user_nps_skip');
const userAutoLoginHistory = require("./user_auto_login_history");
const approverModel = require('./approverModel');
const userMaster = require('./user');

module.exports = {
    userProfile,
    user,
    userSource,
    userLoginInfo,
    userAddress,
    mobileVerification,
    documentType,
    userLoginHistory,
    userInfoMongo,
    userDocument,
    userGeneralInfo,
    utmParameters,
    userBlock,
    userRestrcitionCheck,
    networkUsers,
    userRestrcitionLimit,
    deviceMaster,
    deviceUserMapping,
    ipMaster,
    deviceIpBlockSettingLog,
    userAccountAction,
    userNpsRating,
    userNpskipCount,
    userAutoLoginHistory,
    approverModel,
    userMaster
};