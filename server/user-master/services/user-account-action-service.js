'use strict';
const { userAccountActionDao, rawQueriesDao, userDao } = require('../dao-manager');
const userAccountrawQueriesDao = require('../../user-account/dao-manager/raw-queries-dao')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const { MAX_DELETE_USER_ACCOUNT_TIME, MAX_DELETE_REVERT_TIME, EMAIL_TEMPLATE_ID, SEND_EMAIL } = require('../../utils/constants');
const path = require('path');
const constant = require('../../utils/constants');
const MessagePublisher = require('../../utils/message_publisher');
const { refreshAccount } = require('../../user-account/services');

class UserAccountActionServices {
    static async initiateDeleteAccountRequest(deleteReqStatus, status, userId) {
        let response = utils.responseFormat();

        if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED') {
            response.code = responseCode.DELETE_ACCOUNT_REQUEST_ALREADY_INITIATED;
            return response;
        }

        if ((!deleteReqStatus || deleteReqStatus.status == 'DELETE-REVERTED')) {
            logger.info('inserting user account delete request...')
            await userAccountActionDao.insert({
                userId,
                status,
                token: utils.generateToken(),
                requestRaisedAt: utils.mysqlDate()
            });
            MessagePublisher.publish('DELETE_ACCOUNT_REQUEST', { userId, action:"INITIATED" });
            let emailData = {
                userId,
                devName: EMAIL_TEMPLATE_ID.DELETE_USER_ACCOUNT_REQUEST,
                templateData: {
                    MAX_DELETE_ACCOUNT_TIME: MAX_DELETE_USER_ACCOUNT_TIME
                }
            };
            utils.post(SEND_EMAIL, emailData);
        }
        return response;
    }

    static async revertDeleteAccountRequest(deleteReqStatus, status) {
        let response = utils.responseFormat();

        if ((!deleteReqStatus || deleteReqStatus.status == 'DELETE-REVERTED')) {
            response.code = responseCode.DELETE_ACCOUNT_REQUEST_NOT_FOUND;
            return response;
        }
        
        if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED') {
            logger.info('updating user account delete request...');
            await userAccountActionDao.update({ id: deleteReqStatus.id }, {
                status,
                requestRaisedAt: utils.mysqlDate()
            });
            let userData = await rawQueriesDao.getUserData({ userId: deleteReqStatus.userId});
            if(userData){
                MessagePublisher.publish('DELETE_ACCOUNT_REQUEST', { userId: deleteReqStatus.userId, action:"REVERTED",phone:userData.mobile,email:userData.email });
                let emailData = {
                    userId: deleteReqStatus.userId,
                    devName: EMAIL_TEMPLATE_ID.USER_ACCOUNT_REACTIVATION,
                    email: userData.email
                };
                utils.post(SEND_EMAIL, emailData);
            }
        }
        return response;
    }

    static async deleteAccountRequest (requestBody, token = '') {
        let responseObject = utils.responseFormat();
        try {
            let { userId, status } = requestBody;
            let deleteReqStatus = {};

            if (token) {
                logger.info('Invoked via API call...');

                let data = await userAccountActionDao.findOne({ token }, ['id', 'userId', 'status', 'requestRaisedAt', 'createdAt', 'updatedAt']);
                logger.info({data}, '-> header token data');
                if (!data) {
                    logger.error('validateServerAuthentication failed', token);
                    responseObject.code = responseCode.INVALID_SERVER_AUTHENTICATION;
                    return responseObject;
                }
                deleteReqStatus = data;
            } else {
                logger.info('Invoked via internal call...');
                deleteReqStatus = await userAccountActionDao.find({
                    query: {
                        userId
                    },
                    order: [
                        ['id', 'DESC']
                    ],
                    attributes: ['id', 'userId', 'status', 'requestRaisedAt', 'createdAt', 'updatedAt']
                });
                deleteReqStatus = deleteReqStatus[0];
            }

            let daysPassed = false;

            if (deleteReqStatus)
                daysPassed = utils.getDayDifference(deleteReqStatus.requestRaisedAt, new Date());
            logger.info({deleteReqStatus}, '-> deleteReqStatus');
            logger.info({daysPassed}, '-> daysPassed');

            if ((deleteReqStatus && deleteReqStatus.status == 'DELETED') || (deleteReqStatus && deleteReqStatus.status !== 'DELETE-REVERTED' && daysPassed > MAX_DELETE_USER_ACCOUNT_TIME)) {
                responseObject.code = responseCode.ACCOUNT_DELETED;
                return responseObject;
            } else if (deleteReqStatus && deleteReqStatus.status !== 'DELETE-REVERTED' && daysPassed > MAX_DELETE_REVERT_TIME) {
                responseObject.code = responseCode.DELETE_ACCOUNT_REVERT_TIME_EXCEED;
                return responseObject;
            } else {
                if (status == 'DELETE-INITIATED') {
                    let response = await this.initiateDeleteAccountRequest(deleteReqStatus, status, userId);
                    responseObject = utils.response(response.code, response.data);
                    return responseObject;
                }

                if (status == 'DELETE-REVERTED') {
                    let response = await this.revertDeleteAccountRequest(deleteReqStatus, status);
                    responseObject = utils.response(response.code, response.data);
                    return responseObject;
                }
            }
        } catch (error) {
            throw error;
        }
    }

    static async getUserDeleteAccountRequestStatus(userId) {
        let response = utils.response(responseCode.SUCCESS, {
            deleteRequestRaised: false,
            revertRequestAllowed: false
        });

        if(!userId || typeof userId === 'undefined'){
            return response;
        }

        try {
            if (!userId) return response;
            let deleteReqStatus = await rawQueriesDao.getDeleteAccountRequestStatus(userId);
            logger.info({deleteReqStatus}, '-> getUserDeleteAccountRequestStatus');
            let daysPassed = false;
            if (deleteReqStatus)
                daysPassed = utils.getDayDifference(deleteReqStatus.request_raised_at, new Date());
            logger.info({daysPassed}, '-> getUserDeleteAccountRequestStatus');

            if (deleteReqStatus && deleteReqStatus.status == 'DELETED') {
                response = utils.response(responseCode.ACCOUNT_DELETED_PERMANENTLY, {});
            } else if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED' && daysPassed > constant.MAX_DELETE_USER_ACCOUNT_TIME) {
                response = utils.response(responseCode.ACCOUNT_DELETED_PERMANENTLY, {});
            } else if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED' && daysPassed > constant.MAX_DELETE_REVERT_TIME) {
                response = utils.response(responseCode.DELELE_ACCOUNT_REQUEST_RAISED, {
                    deleteRequestRaised: true,
                    revertRequestAllowed: false
                });
            } else if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED' && daysPassed <= constant.MAX_DELETE_REVERT_TIME) {
                response = utils.response(responseCode.DELELE_ACCOUNT_REQUEST_RAISED, {
                    deleteRequestRaised: true,
                    revertRequestAllowed: true, // It is used in frontend to show popup to user that if they want to reactivate the account.
                    token: deleteReqStatus.token
                });
            }
            return response;
        } catch (error) {
            logger.error({
                error,
                methodName: 'getUserDeleteAccountRequestStatus',
                fileName: path.basename(__filename)
            });
            return response;
        }
    }

    static async deleteUserAccount(requestObject) { // This will be called by cron - delete user account if it exist in db for more than 'MAX_DELETE_USER_ACCOUNT_TIME'.
        let responseObject = utils.responseFormat();
        try {
            logger.info('Executing delete user account method...');
            let deleteReqAccount = await rawQueriesDao.getUserDeleteRequestData(MAX_DELETE_USER_ACCOUNT_TIME);
            logger.info({deleteReqAccount}, '-> deleteReqAccount');

            for (let user of deleteReqAccount) {
                let {email} = await rawQueriesDao.getUserEmail(user.user_id)
                let response = await refreshAccount({ userId: user.user_id });
                logger.info({response}, '-> refreshAccount');

                if (response.code == responseCode.SUCCESS) {
                    await userDao.update({ userId: user.user_id }, { status: 'deleted' });
                    await userAccountActionDao.update({ id: user.id}, { status: 'DELETED' });
                    let userBalanceInfo = await userAccountrawQueriesDao.getUserGameAccount(user.user_id);
                    const vip = userBalanceInfo.find(vip =>vip.chipType=='VIP')?userBalanceInfo.find(vip =>vip.chipType=='VIP').chips:0;
                    const vipIb = userBalanceInfo.find(vip =>vip.chipType=='VIP_IB')?userBalanceInfo.find(vip =>vip.chipType=='VIP_IB').chips:0;
                    const vipTb = userBalanceInfo.find(vip =>vip.chipType=='VIP_TB')?userBalanceInfo.find(vip =>vip.chipType=='VIP_TB').chips:0;
                    const realAmount = (vip-vipIb-vipTb) && vip-vipIb-vipTb > 0 ?(vip-vipIb-vipTb):0;

                    let eventData = {
                        userId:parseInt(user.user_id),
                        email,
                        amount:realAmount,
                        source:'cron'
                    }
                    logger.info(eventData,'delete wallet expiry ----->');
                    MessagePublisher.publish('delete_wallet_expiry',eventData);
                        
                    let emailData = {
                        userId: user.user_id,
                        devName: EMAIL_TEMPLATE_ID.USER_ACCOUNT_DELETED,
                        email: user.email
                    };
                    utils.post(SEND_EMAIL, emailData);
                }
            }
        } catch (error) {
            logger.error({
                error,
                methodName: 'deleteUserAccount',
                fileName: path.basename(__filename)
            });
            throw error;
        }
        return responseObject;
    }
}

module.exports = UserAccountActionServices;