"use strict";

const bankVerificationController = require("./bank-account-verification-controller");
const panVerificationController = require("./pan-verificaiton-controller");
const userNameChangeController = require("./user-name-change-controller");
const userNameChangeListController = require("./user-name-change-list-controller");
const userNameChangeApproveController = require("./user-name-change-approve-controller");
const userMobileChangeController = require("./user-mobile-change-controller");
const userMobileChangeListController = require("./user-mobile-change-list-controller");
const adminRemarkAddController = require("./admin-remark-add-controller");
const adminRemarksFetchController = require("./admin-remarks-fetch-controller");
const adminRemarkUpdateController = require("./admin-remark-update-controller");
const adminRemarkDeleteController = require("./admin-remark-delete-controller");
const interchangeMobileController = require("./interchange-mobile-controller");
const userEmailChangeController = require("./user-email-change-controller");
const userEmailChangeListController = require("./user-email-change-list-controller");
const userEmailChangeApproveController = require("./user-email-change-approve-controller");
const userMobileChangeApproveController = require("./user-mobile-change-approve-controller");
const {addAffiliate, editAffiliate, listAffiliate,getAffiliate} = require("./affiliate-controller");
const blockUserController = require("./block-user-controller");
const userBlockApproveController = require("./user-block-approve-controller");
const userBlockListController = require("./user-block-list");
const userProfileController = require("./user-account-info-controller");
const ticketInfoController = require("./ticket-info-controller");
const realToVip = require("./real-to-vip-controller");
const userReleaseUnitInfoController = require("./user-release-unit-info-controller");
const userFreemiumController = require("./user-freemium-account-info-controller");
const userProfileVipController = require("./user-acount-info-vip-controller");
const userProfileVipDemoController = require("./user-account-info-vip-demo-controller");
const userRedeemableBalanceController = require("./user-redeemable-balance-controller");
const userDebitBalanceController = require("./user-debit-balance-controller");
const userRemarksController = require("./user-remarks-controller");
const duplicateUserController = require("./duplicate-user-controller");
const userSearchBuyChipLimitController = require("./user-search-buy-chip-limit-controller");
const userBuyChipLimitUpdateController = require("./user-buy-chip-limit-update-controller");
const disputeRaisedListController = require("./dispute-raised-list-controller");
const disputeRequestApproveController = require("./dispute-request-approve-controller");
const updateDnsStatusController = require("./update-dnc-status-controller");
const blockingPromotionalMailController = require("./blocking-promotional-mail-controller");
const {blockRedeemListController,downloadBlockRedeemList} = require("./block-redeem-list-controller");
const blockUnblockUserRedeemController = require("./block-unblock-user-redeem-controller");
const { downloadGameLogs, downloadLogFile } = require("./game-log-controller");
const bulkApproveBlockUser= require('./bulk-approve-block-user-controller')
const {addInternalUser,deleteInternalUser,getInternalUserList}= require("./internal-user-controller");
const {refreshMobile, refreshMobileList} = require("./refresh-mobile-controller");
const swapMobileController= require('./swap-mobile-controller');
const refreshAccountController= require('./refresh-account-controller');
const toggleUserPurchaseRedeemModeController = require('./toggle-user-purchase-redeem-mode');
// const getPendingAffiliateApproval=require('./get-pending-affiliate-approval');

const partnerController = require('./partner-controller');
const verifyMobileController=require('./mobile-verification-controller');
const verifyEmailController=require('./email-verification-controller')

const blockedChatUserListController = require('./blocked-chat-user-list-controller');
const blockUnblockUSerChatController = require('./block-unblock-user-chat-controller');
const {setCronController,deleteCronController,listOfActiveTickets,editCronController,updateCronController,listOfCronController} = require('../controllers/panel-tourney-controller');
const complianceTagUpdate=require('./compliance-tag-update-controller');
const {markUserWrongWithBulk,markUserWrongNumberController} = require('./mark-user-wrong-number-controller');
const getUserLastDispute = require('./user-last-dispute-controller');
const updateWebengageAttributes = require('./update-webengage-attributes');
const {getPendingAffiliateApproval,addAffiliatecsv,approveAffiliateTags} = require('./change-affiliate-user-tag-controller');
const {getUserPlatforms} = require("./user-platform-controller")

module.exports = {
    getUserLastDispute,
    getPendingAffiliateApproval,
    setCronController,
    listOfActiveTickets,
    editCronController,
    updateCronController,
    listOfCronController,
    deleteCronController,
    markUserWrongWithBulk,
    markUserWrongNumberController,
    complianceTagUpdate,
    getPendingAffiliateApproval,
    userProfileController,
    ticketInfoController,
    realToVip,
    addAffiliatecsv,
    userReleaseUnitInfoController,
    userFreemiumController,
    userProfileVipController,
    userProfileVipDemoController,
    bankVerificationController,
    panVerificationController,
    userRedeemableBalanceController,
    userDebitBalanceController,
    userRemarksController,
    toggleUserPurchaseRedeemModeController,
    partnerController,
    userNameChangeController,
    userNameChangeListController,
    userNameChangeApproveController,
    userMobileChangeController,
    userMobileChangeListController,
    userMobileChangeApproveController,
    adminRemarkAddController,
    adminRemarksFetchController,
    adminRemarkUpdateController,
    adminRemarkDeleteController,
    interchangeMobileController,
    userEmailChangeController,
    userEmailChangeListController,
    userEmailChangeApproveController,
    addAffiliate,
    editAffiliate,
    listAffiliate,
    blockUserController,
    userBlockApproveController,
    userBlockListController,
    duplicateUserController,
    userSearchBuyChipLimitController,
    userBuyChipLimitUpdateController,
    disputeRaisedListController,
    disputeRequestApproveController,
    updateDnsStatusController,
    blockingPromotionalMailController,
    blockRedeemListController,
    blockUnblockUserRedeemController,
    downloadGameLogs,
    downloadLogFile,
    bulkApproveBlockUser,
    addInternalUser,
    deleteInternalUser,
    getInternalUserList,
    refreshMobile,
    refreshMobileList,
    swapMobileController,
    refreshAccountController,
    getAffiliate,
    blockedChatUserListController,
    blockUnblockUSerChatController,
    approveAffiliateTags,
    verifyMobileController,
    verifyEmailController,
    updateWebengageAttributes,
    downloadBlockRedeemList,
    getUserPlatforms
};
