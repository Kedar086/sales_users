"use strict";

const ticketInfoServices = require('./ticket-info-services');
const userAccountServices = require('./user-account-services');
const userChipServices = require('./user-chip-services');
const userReleaseUnitService = require('./user-release-unit-services');
const userFreemiumService = require('./user-freemium-services');
const userAccountVipServices = require('./user-account-vip-services');
const userRedeemableBalanceServices = require('./user-redeemable-balance-services');
const userDebitBalanceServices = require('./user-debit-balance-services');
const userAccountVipDemoServices= require('./user-account-vip-demo-service');
const verification=require('./user-third-party-verification');
const userBankingDetails=require('./user-banking-information');
const toggleUserPurchaseRedeemMode = require('./purchase-redeem-mode-services');
const partnerServices = require('./partner-services');
const userNameChangeServices = require("./user-name-change-services");
const userNameChangeListService = require("./user-name-change-list-service");
const userNameChangeApproveService = require("./user-name-change-approve-service");
const userMobileChangeService = require("./user-mobile-change-service");
const userMobileChangeListService = require("./user-mobile-change-list-service");
const adminRemarkAddService = require("./admin-remark-add-service");
const adminRemarksFetchService = require("./admin-remarks-fetch-service");
const adminRemarkUpdateService = require("./admin-remark-update-service");
const adminRemarkDeleteService = require("./admin-remark-delete-service");
const interchangeMobileService = require("./interchange-mobile-service");
const userEmailChangeService = require("./user-email-change-service");
const userEmailChangeListService = require("./user-email-change-list-service");
const userEmailChangeApproveService = require("./user-email-change-approve-service");
const userMobileChangeApproveService = require("./user-mobile-change-approve-service");
const affiliateService = require("./affiliate");
const blockUserService = require("./block-user-service"); 
const userBlockApproveService = require("./user-block-approve-service");
const userBlockListService = require("./user-block-list-service");
const duplicateUserService = require("./duplicate-user-service");
const userSearchBuyChipLimitService = require("./user-search-buy-chip-limit-service");
const userBuyChipLimitUpdateService = require("./user-buy-chip-limit-update-service");
const DisputeRaisedServices = require("./dispute-raised-services");
const DncAndSubscriptionServices = require("./dnc-and-subscription-services");
const blockRedeemServices = require("./block-redeem-services");
const gameLogServices = require("./game-log-services");
const bulkApproveBlockUser= require('./bulk-approve-block-user-service');
const internalUserService = require("./internal-user-service");
const refreshMobileService = require("./refresh-mobile-service");
const swapMobileService = require('./swap-mobile-service');
const refreshAccount = require('./refresh-account-service');
const blockedChatServices = require('./block-user-chat-service');
const mobileVerificationService=require('./verify-Mobile-service')
const emailVerificationService=require('./email-verification-service');
const updateWebengageAttributesService = require('./update-webengage-attributes-service');
const screenNameChangeService = require("./screen-name-change-service");
const getScreenNameData = require("./screenname-get-service");

// const {} = require('./')
// const ticketInfoServices = require('./ticket-info-services');
// const userAccountServices = require('./user-account-services');
// const userChipServices = require('./user-chip-services');
// const userReleaseUnitService = require('./user-release-unit-services');
// const userFreemiumService = require('./user-freemium-services');
// const userAccountVipServices = require('./user-account-vip-services');
// const userRedeemableBalanceServices = require('./user-redeemable-balance-services');
// const userDebitBalanceServices = require('./user-debit-balance-services');
// const userAccountVipDemoServices= require('./user-account-vip-demo-service');


// const verification=require('./user-third-party-verification');
// const userBankingDetails=require('./user-banking-information');
const {getUsersSourceService,getPendingAffiliateApprovalService,addAffiliatecsv,approveAffiliateTags,updateUserAffiliateTagChangeInfo,getUserAffiliateTagChangeInfo,getUsersSourceWithUtmSources,removeUserAffiliateTagChangeInfo,addUserAffiliateTagChangeInfo} = require('./change-affiliate-user-tag-service')
 
const {setCronService,deleteCronService,listOfActiveTicketsService,editCronService,updateCronService} = require('../services/panel-tourney-services')

const {markUserWrongWithBulkService,markUserbyIdService,updateWrongNumber} = require('./mark-user-wrong-number-service')
const getUserLastDisputeService = require('./user-last-dispute-service')
const complianceTagUpdateService = require('./compliance-tag-update-service')
const platFormServices = require("./user-platform-service")

module.exports = {
  getUserLastDisputeService,
  complianceTagUpdateService,
  addUserAffiliateTagChangeInfo,
  removeUserAffiliateTagChangeInfo,
  getUsersSourceWithUtmSources,
  getUserAffiliateTagChangeInfo,
  updateUserAffiliateTagChangeInfo,
  addAffiliatecsv,
  approveAffiliateTags,
  getUsersSourceService,
  getPendingAffiliateApprovalService,
  editCronService,
  setCronService,
  deleteCronService,
  updateCronService,
  listOfActiveTicketsService,
  markUserWrongWithBulkService,
  markUserbyIdService,
  updateWrongNumber,
  userChipServices,
  ticketInfoServices,
  userAccountServices,
  userReleaseUnitService,
  userFreemiumService,
  userAccountVipServices,
 
  verification,
  userBankingDetails,
  userAccountVipDemoServices,
  userRedeemableBalanceServices,
  userDebitBalanceServices,
  toggleUserPurchaseRedeemMode,
  partnerServices,
  userRedeemableBalanceServices,
  userDebitBalanceServices,
  userNameChangeServices,
  screenNameChangeService,
  getScreenNameData,
  userNameChangeListService,
  userNameChangeApproveService,
  userMobileChangeService,
  userMobileChangeListService,
  adminRemarkAddService,
  adminRemarksFetchService,
  adminRemarkUpdateService,
  adminRemarkDeleteService,
  interchangeMobileService,
  userEmailChangeService,
  userEmailChangeListService,
  userEmailChangeApproveService,
  userMobileChangeApproveService,
  affiliateService,
  blockUserService,
  userBlockApproveService,
  userBlockListService,
  duplicateUserService,
  userSearchBuyChipLimitService,
  userBuyChipLimitUpdateService,
  DisputeRaisedServices,
  DncAndSubscriptionServices,
  blockRedeemServices,
  gameLogServices,
  bulkApproveBlockUser,
  mobileVerificationService,
  emailVerificationService,
  
  // userChipServices,
  // ticketInfoServices,
  // userAccountServices,
  // userReleaseUnitService,
  // userFreemiumService,
  // userAccountVipServices,
  // verification,
  // userBankingDetails,
  // userAccountVipDemoServices,
  // userRedeemableBalanceServices,
  // userDebitBalanceServices,
  toggleUserPurchaseRedeemMode,
  internalUserService,
  refreshMobileService,
  swapMobileService,
  refreshAccount,
  blockedChatServices,
  updateWebengageAttributesService,
  platFormServices
};
