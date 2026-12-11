'use strict';
const accountInfo = require('./user-account-info-request');
const ticketInfo = require('./ticket-info-request');
const realToVip = require('./real-to-vip-request');
const userReleaseUnit = require('./user-release-unit-info-request');
const userBlockUnblock = require('./user-block-unblock-request');
const partnerInfo = require('./user-partner-info-request');
const userNameChange = require('./username-change-request');
const userEmailChange = require('./email-change-request');
const disputeRaisedList = require('./dispute-raised-request');
const disputeApproveRequest = require('./dispute-approve-request');
const blockUserRequest = require('./block-user-request');
const blockUserList= require('./block-user-list-request');
const approveBlockUser= require('./approve-block-user-request');
const bulkApproveUserRequest= require('./bulk-approve-user-requrest');
const blockUnblockUserRedeem = require('./user-block-unblock-redeem-request');
const affiliateRequest = require('./affiliate-add-request');
const dnc = require('./dnc-request');
const markuserbyidRequest=require('./mark-user-wrong-number-request');
const dncSubscription = require('./dnc-subscription');
const addInternalUser = require('./add-internal-user-request');
const deleteInternalUser = require('./delete-internal-user-request');
const refreshMobile = require('./refresh-mobile-request');
const swapMobile = require('./swap-mobile-request');
const refreshAccount = require('./refresh-account-request');
const blockUnblockUserChat = require('./block-unblock-user-chat-request');
const addAffiliateCsv= require('./affiliate-add-csv-request');
const validateId = require('./panel-tourney-request')
const markUserWrongNumberBulkRequest = require('./mark-user-wrong-number-bulk-request')
const interchangeMobilerequest=require('./interchange-mobile-request');
const verifyMobileRequest=require('./verify-mobile-request');
const complianceTagRequest = require('./compliance-tag-request');
const userLastDisputeRequest=require('./user-last-dispute-request')
const updateWebengageAttributes= require('./update-webengage-attributes');
const downloadBlockRedeemList= require('./blocked-redeem-download-request')
const userPlatFormRequest = require("./user-platform-get-request")
module.exports = {
    verifyMobileRequest,
    validateId,
    complianceTagRequest,
    accountInfo,
    addAffiliateCsv,
    ticketInfo,
    realToVip,
    userReleaseUnit,
    userBlockUnblock,
    partnerInfo,
    userNameChange,
    disputeRaisedList,
    disputeApproveRequest,
    approveBlockUser,
    blockUserList,
    blockUserRequest,
    bulkApproveUserRequest,
    blockUnblockUserRedeem,
    affiliateRequest,
    dnc,
    dncSubscription,     
    userEmailChange,
    addInternalUser,
    deleteInternalUser,
    refreshMobile,
    swapMobile,
    refreshAccount,
    blockUnblockUserChat,
    markuserbyidRequest,
    markUserWrongNumberBulkRequest,
    interchangeMobilerequest,
    userLastDisputeRequest,
    updateWebengageAttributes,
    downloadBlockRedeemList,
    userPlatFormRequest
}

