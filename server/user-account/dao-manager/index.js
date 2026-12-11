'use strict';

const rawQueriesDao = require('./raw-queries-dao');
const loyaltyDao = require('./loyalty-dao');
const userDao= require('./user-dao');
const userProfileDao= require('./user-profile-dao');
const officeUserGamePlayDao= require('./office-user-game-play-dao');
const customDataDao = require('./custom-data-dao');
const partnerDao = require('./partner-dao');
const partnerAccountDao = require('./partner-account-dao');
const partnerModulePermissionDao = require('./partner-module-permission-dao');
const partnerModuleDao = require('./partner-module-dao');
const userBlockDao= require('./user-block-dao');
const userProfileRemarks = require('./cp-user-profile-remarks-dao')
const userSourceDao= require('../../user-master/dao-manager/user-source-dao');
const userProfileRemarksDao=require('./user-profile-remarks-dao');
const complianceTagUpdateDao= require('../dao-manager/cp-user-profile-dao');
const userPlatFormDao = require("./user_platform-dao")

module.exports = {
  complianceTagUpdateDao,
  rawQueriesDao,
  loyaltyDao,
  customDataDao,
  partnerDao,
  userDao,
  userProfileDao,
  officeUserGamePlayDao,
  partnerAccountDao,
  partnerModulePermissionDao,
  partnerModuleDao,
  userBlockDao,
  userProfileRemarks,
  userSourceDao,
  userProfileRemarksDao,
  userPlatFormDao
};
