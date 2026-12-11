'use strict';

const loyality= require('./cp_loyalty');
const user = require('./cp_user');
const userProfile = require('./cp_user_profile');
const officeUserGamePlay= require('./cp_office_user_game_play');
const loyality = require('./cp_loyalty');
const customData = require('./cp_custom_data');
const partner = require('./cp_partners');
const partnerAccount = require('./cp_partner_account');
const partnerModulePermission = require('./cp_partner_module_permission');
const partnerModule = require('./cp_partner_module');
const userBlockModule= require('./cp_user_block');
const cpUserProfileRemark=require('./cp_user_profile_remark')

module.exports = {
  loyality,
  customData,
  partner,
  partnerAccount,
  partnerModulePermission,
  partnerModule,
  userBlockModule,
  user,
  userProfile,
  officeUserGamePlay,
  cpUserProfileRemark
};
