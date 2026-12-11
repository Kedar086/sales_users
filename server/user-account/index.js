"use strict";
/**
 * Created by lalit on 30/4/19.
 */

const express = require("express");
const routes = express.Router();
const controller = require("./controllers");
const validate = require("./requests");
const middleware = require("../middleware");
const multipart = require('connect-multiparty')
const multipartMiddleware = multipart();

routes.get(
  "/account/info",
  // middleware.validateUserToken,
  validate.accountInfo,
  controller.userProfileController
);
routes.get(
  "/ticket/info",
  // middleware.validateUserToken,
  validate.ticketInfo,
  controller.ticketInfoController
);
routes.get(
  "/ticket/info/admin",
  middleware.validateAdminToken,
  validate.ticketInfo,
  controller.ticketInfoController
);
routes.post(
  "/real-to-vip",
  middleware.validateUserToken,
  validate.realToVip,
  controller.realToVip
);
routes.get(
  "/user-release-unit",
  middleware.validateUserToken,
  validate.userReleaseUnit,
  controller.userReleaseUnitInfoController
);
routes.get(
  "/user-release-unit/admin",
  middleware.validateAdminToken,
  validate.userReleaseUnit,
  controller.userReleaseUnitInfoController
);
routes.get(
  "/account/balance/info",
  // middleware.validateServerAuthentication,
  validate.accountInfo,
  controller.userProfileController
);

routes.get(
  "/account/info/freeroll",
  middleware.validateServerAuthentication,
  validate.accountInfo,
  controller.userFreemiumController
);
routes.get(
  "/account/info/vip",
  // middleware.validateUserToken,
  validate.accountInfo,
  controller.userProfileVipController
);
routes.get(
  "/account/info/vip/admin",
  middleware.validateAdminToken,
  validate.accountInfo,
  controller.userProfileVipController
);
routes.get(
  "/verification/pan",
  middleware.validateServerAuthentication,
  controller.panVerificationController
);
routes.get(
  "/verification/bankAccount",
  middleware.validateServerAuthentication,
  controller.bankVerificationController
);

routes.get(
  "/account/redeemableBalance",
  //  middleware.validateUserToken,
  validate.accountInfo,
  controller.userRedeemableBalanceController
);

routes.get(
  "/account/redeemableBalance/info",
  middleware.validateServerAuthentication,
  validate.accountInfo,
  controller.userRedeemableBalanceController
);
routes.get(
  "/account/redeemableBalance/info/admin",
  middleware.validateAdminToken,
  validate.accountInfo,
  controller.userRedeemableBalanceController
);

routes.get(
  "/account/debitBalance/admin",
  middleware.validateAdminToken,
  validate.accountInfo,
  controller.userDebitBalanceController
);
routes.get(
  "/account/debitBalance",
  // middleware.validateServerAuthentication,
  controller.userDebitBalanceController
);
// routes.post(
//   "/remarks",
//   middleware.validateServerAuthentication,
//   controller.userRemarksController
// );
routes.post(
  "/remarks/admin",
  middleware.validateAdminToken,
  controller.userRemarksController.insertUserProfileRemarks
);
routes.get(
  "/remarks/admin",
  // middleware.validateAdminToken,
  controller.userRemarksController.getUserProfileRemarks
);
routes.get(
  "/account/info/cashierIonic",
  middleware.validateUserToken,
  validate.accountInfo,
  controller.userProfileVipDemoController
);
routes.get('/account/debitBalance/admin', middleware.validateAdminToken, validate.accountInfo, controller.userDebitBalanceController);
routes.get('/account/debitBalance', middleware.validateServerAuthentication, controller.userDebitBalanceController);
routes.post('/remarks', middleware.validateServerAuthentication, controller.userRemarksController.insertUserProfileRemarks);

routes.get('/account/info/cashierIonic', middleware.validateUserToken, validate.accountInfo, controller.userProfileVipDemoController);
routes.post('/userBlockUnblock', middleware.validateServerAuthentication, validate.userBlockUnblock, controller.toggleUserPurchaseRedeemModeController)
// changes

routes.post('/partner/addPartner', middleware.validateAdminToken, validate.partnerInfo.addPartner, controller.partnerController.addPartner);
routes.get('/partner/listPartner', middleware.validateAdminToken, controller.partnerController.listPartner);
routes.get('/partner/listApprovePartner', middleware.validateAdminToken, controller.partnerController.listApprovePartner);
routes.post('/partner/updatePartner', middleware.validateAdminToken, validate.partnerInfo.updatePartner, controller.partnerController.updatePartner);
routes.post('/partner/approvePartner', middleware.validateAdminToken, validate.partnerInfo.approvePartner, controller.partnerController.approvePartner);
routes.get('/partner/getPartner', middleware.validateAdminToken, validate.partnerInfo.editPartner, controller.partnerController.editPartner);
routes.get('/partner/getModule', 
  middleware.validateAdminToken, controller.partnerController.getModule);

routes.post(
  "/user-name-change",
  middleware.validateAdminToken,
  validate.userNameChange,
  controller.userNameChangeController
);
routes.get(
  "/user-name-change-list",
  middleware.validateAdminToken,
  controller.userNameChangeListController
);
routes.post(
  "/approve-user-name-change",
  middleware.validateAdminToken,
  controller.userNameChangeApproveController
);
routes.post(
  "/user-mobile-change",
  middleware.validateAdminToken,
  controller.userMobileChangeController
);
routes.get(
  "/user-mobile-change-list",
  middleware.validateAdminToken,
  controller.userMobileChangeListController
);
routes.post(
  "/admin-remarks",
  middleware.validateAdminToken,
  controller.adminRemarkAddController
);
routes.get(
  "/admin-remarks",
  // middleware.validateAdminToken,
  controller.adminRemarksFetchController.adminRemarksFetch
);

routes.get(
  "/master-admin-remarks",
  middleware.validateAdminToken,
  controller.adminRemarksFetchController.masterAdminRemarksFetch
);
routes.patch(
  "/admin-remarks",
  middleware.validateAdminToken,
  controller.adminRemarkUpdateController
);
routes.delete(
  "/admin-remarks",
  middleware.validateAdminToken,
  controller.adminRemarkDeleteController
);
routes.post(
  "/interchange-mobile",
  validate.interchangeMobilerequest,
  middleware.validateAdminToken,
  controller.interchangeMobileController
);
routes.post(
  "/user-email-change",
  middleware.validateAdminToken,
  validate.userEmailChange,
  controller.userEmailChangeController
);
routes.get(
  "/user-email-change-list",
  middleware.validateAdminToken,
  controller.userEmailChangeListController
);
routes.post(
  "/approve-user-email-change",
  middleware.validateAdminToken,
  controller.userEmailChangeApproveController
);
routes.post(
  "/approve-user-mobile-change",
  // middleware.validateAdminToken,
  controller.userMobileChangeApproveController
);
routes.post(
  "/add-affiliate",
  // middleware.validateAdminToken,
  validate.affiliateRequest.addAffliateRequest,
  controller.addAffiliate,
);
routes.post(
  "/add-csv-affiliate",
  multipartMiddleware,
  validate.addAffiliateCsv,
  middleware.validateAdminToken,
  controller.addAffiliatecsv,

);
routes.post(
  "/update-affiliate",
  middleware.validateAdminToken,
  validate.affiliateRequest.updateAffliateRequest,
  controller.editAffiliate
);
routes.get(
  "/get-affiliate-details",
  middleware.validateAdminToken,
  validate.affiliateRequest.getAffiliateById,
  controller.getAffiliate
);
routes.get(
  "/list-affiliate",
  middleware.validateAdminToken,
  controller.listAffiliate
);

routes.post(
  "/approve-affiliateTag",
  middleware.validateAdminToken,
  validate.affiliateRequest.approveAffliateTagRequest,
  controller.approveAffiliateTags
);
routes.post(
  "/block-user",
  multipartMiddleware,
  validate.blockUserRequest,
  middleware.validateAdminToken,
  controller.blockUserController
);
routes.post(
  "/approve-block-user",
  validate.approveBlockUser,
  middleware.validateAdminToken,
  controller.userBlockApproveController
);
routes.get(
  "/block-user-list",
  validate.blockUserList,
  middleware.validateAdminToken,
  controller.userBlockListController
);

routes.post(
  "/approve-multiple-block-user",
  validate.bulkApproveUserRequest,
  middleware.validateAdminToken,
  controller.bulkApproveBlockUser
);

middleware.validateAdminToken,
  routes.post(
    "/duplicate-user",
    middleware.validateAdminToken,
    controller.duplicateUserController
  );
routes.get(
  "/buy-chip-limit",
  middleware.validateAdminToken,
  controller.userSearchBuyChipLimitController
);
routes.post(
  "/buy-chip-limit",
  middleware.validateAdminToken,
  controller.userBuyChipLimitUpdateController
);
routes.get(
  "/dispute-raised-list",
  validate.disputeRaisedList,
  middleware.validateAdminToken,
  controller.disputeRaisedListController
);
routes.post(
  "/dispute-request-approve",
  validate.disputeApproveRequest,
  middleware.validateAdminToken,
  controller.disputeRequestApproveController
);
routes.post(
  "/update-dnc-status",
  middleware.validateAdminToken,
  validate.dnc,
  controller.updateDnsStatusController
);
routes.post(
  "/blocking-promotional",
  middleware.validateAdminToken,
  validate.dncSubscription,
  controller.blockingPromotionalMailController
);
routes.get(
  "/block-redeem-list",
  middleware.validateAdminToken,
  validate.blockUnblockUserRedeem.getBlockRedeemUsersList,
  controller.blockRedeemListController
);
routes.post(
  "/block-unblock-user-redeem",
  middleware.validateAdminToken,
  validate.blockUnblockUserRedeem.blockUnblockUserRedeem,
  controller.blockUnblockUserRedeemController
);
routes.get(
  "/game-logs",
  middleware.validateAdminToken,
  controller.downloadGameLogs
);
routes.get(
  "/log-file",
  middleware.validateAdminToken,
  controller.downloadLogFile
);

routes.post(
  "/add-internal-user",
  middleware.validateAdminToken,
  validate.addInternalUser,
  controller.addInternalUser
);

routes.post(
  "/delete-internal-user",
  middleware.validateAdminToken,
  validate.deleteInternalUser,
  controller.deleteInternalUser
);

routes.get(
  "/internal-user-list",
  middleware.validateAdminToken,
  controller.getInternalUserList
);

routes.post(
  "/refresh-mobile",
  middleware.validateAdminToken,
  validate.refreshMobile,
  controller.refreshMobile,
);

routes.post(
  "/swap-mobile",
  middleware.validateAdminToken,
  validate.swapMobile,
  controller.swapMobileController
);

routes.get(
  "/refresh-mobile-list",
  middleware.validateAdminToken,
  controller.refreshMobileList
);

routes.post(
  "/refresh-account",
  middleware.validateAdminToken,
  validate.refreshAccount,
  controller.refreshAccountController
);

routes.get(
  "/blocked-chat-user-list",
  middleware.validateAdminToken,
  validate.blockUnblockUserChat.getBlockedChatUsersList,
  controller.blockedChatUserListController
);

routes.post(
  "/block-unblock-user-chat",
  middleware.validateAdminToken,
  validate.blockUnblockUserChat.blockUnblockUserChat,
  controller.blockUnblockUSerChatController
);
// adding new Cron 
routes.post('/addCrons', middleware.validateAdminToken, controller.setCronController)
// to get list of crons
routes.get('/listOfCrons', middleware.validateAdminToken, controller.listOfCronController)
// to get list of active tickets
routes.get('/listOfActiveTickets', middleware.validateAdminToken, controller.listOfActiveTickets)
// for update cron details
routes.put('/updateCrons', middleware.validateAdminToken, validate.validateId, controller.updateCronController)
// for edit crons
routes.get('/editCrons', middleware.validateAdminToken, validate.validateId, controller.editCronController)
// for delete crons
routes.delete('/deleteCrons', middleware.validateAdminToken,
  //validate.validateId,
  controller.deleteCronController)

routes.get(
  '/get-pending-affiliate-approval',
  middleware.validateAdminToken,
  controller.getPendingAffiliateApproval);
routes.post(
  "/mark-user-wrong-number",
  multipartMiddleware,
  middleware.validateAdminToken,
  validate.markUserWrongNumberBulkRequest,
  controller.markUserWrongWithBulk
);
routes.get(
  "/markuserbyid",
  middleware.validateAdminToken,
  validate.markuserbyidRequest,
  controller.markUserWrongNumberController
);

routes.post(
  "/mobile-verification",
  middleware.validateAdminToken,
  validate.verifyMobileRequest,
  controller.verifyMobileController
);


routes.post(
  "/email-verification",
  middleware.validateAdminToken,
  validate.userEmailChange,
  controller.verifyEmailController
);
routes.get(
  "/user-last-dispute",
  middleware.validateAdminToken,
  validate.userLastDisputeRequest,
  controller.getUserLastDispute
);


routes.get(
  '/get-pending-affiliate-approval',
  middleware.validateAdminToken,
  controller.getPendingAffiliateApproval);
routes.put(
  '/update-compliance-tag',
  validate.complianceTagRequest,
  middleware.validateAdminToken,
  controller.complianceTagUpdate);

routes.post(
  "/updateWebengageAttributes",
  middleware.validateServerAuthentication,
  validate.updateWebengageAttributes.updateWebengageAttributes,
  controller.updateWebengageAttributes
);
routes.get(
  "/download/blockedlist",
  middleware.validateServerAuthentication,
  validate.downloadBlockRedeemList,
  controller.downloadBlockRedeemList
)

// platforms
routes.get("/getUserPlatforms",validate.userPlatFormRequest,controller.getUserPlatforms)
routes.get("/getAdminPlatforms",middleware.validateAdminToken,controller.getUserPlatforms)

module.exports = routes;
