"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const constant = require("../../utils/constants");
const {
  getUserInfo,
  checkUserBlockedStatus,
  insertUserProfileRemarks,
} = require("../dao-manager/raw-queries-dao");
const moment = require("moment");
const { userDao, userBlockDao } = require("../../user-master/dao-manager");

class blockUserService {
  async blockUser(reqParams, files) {
    let response = Util.response(responseCode.SUCCESS);
    try {
      let { userId } = reqParams;
      let { type = "csv" } = reqParams;

      let usersData = [];
      if (type == "csv") {
        usersData = await Util.getCsvData(files);
        if (!(usersData.length > 0)) {
          throw new Error("This csv is not a valid csv");
        }
      } else {
        usersData = [{ userId }];
      }

      for (let index = 0; index < usersData.length; index++) {
        let user = usersData[index];
        response = await this.blockBulkUser({
          userId: user.userId,
          status: reqParams.status,
          remarks: reqParams.remarks,
          reason: reqParams.reason,
          blockType: reqParams.blockType,
          adminId: reqParams.adminId,
          adminName: reqParams.adminName,
          fromDate: reqParams.fromDate,
          toDate: reqParams.toDate,
        });
      }
      logger.info(response, "response......");
    } catch (error) {
      logger.error({
        err: error,
        methodName: "blockUser",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
      response.message = error.message;
    }
    return response;
  }

  async blockBulkUser(params) {
    let response = Util.response(responseCode.SUCCESS);
    try {
      let { userId, status, remarks, reason, adminId, adminName, blockType } =
        params;

      let flag = 0;
      let res = "";
      let blockArray, updated_status, unblockArray, requestunblock;

      let check_userid_exist = await getUserInfo(userId);
      if (Object.keys(check_userid_exist).length == 0) {
        response.message = responseMessage[responseCode.USER_NOT_FOUND];
        response.code = responseCode.USER_NOT_FOUND;
        return response;
      }

      let query = {
        userId: check_userid_exist["user_id"],
      };

      let userStatus = await checkUserBlockedStatus(userId);

      if (userStatus && status == "block") {
        if (userStatus["status"] != 0 && status == "block") {
          if (userStatus["status"] == 1 || userStatus["status"] == 2) {
            response.message = responseMessage[responseCode.USER_ALREADY_BLOCK];
          } else if (userStatus["status"] == 3) {
            response.message =
              responseMessage[responseCode.USER_PERMANENT_BLOCK_APPROVAL];
          }
          flag = 1;
        } else {
          if (Object.keys(check_userid_exist).length == 0) {
            response.message = responseMessage[responseCode.USER_NOT_EXIST];
            flag = 3;
          } else {
            if (userStatus["status"] == 1 && status == "block") {
              response.message =
                responseMessage[responseCode.USER_ALREADY_BLOCK];
              flag = 3;
            } else {
              if (blockType != 3 && status == "block") {
                response.message =
                  responseMessage[responseCode.USER_BLOCK_SUCCESSFUL];
              } else if (userStatus["status"] != 1 && status == "block") {
                response.message =
                  responseMessage[responseCode.USER_ACCOUNT_SEND_APPROVAL];
              }
              flag = 2;
            }
          }
        }
      }

      if (remarks != "" && flag != 1) {
        await insertUserProfileRemarks(
          userId,
          remarks,
          reason ,
          adminName,
          status
        );

        if (flag == 1 || flag == 3) return response;

        if (
          blockType == 3
          //&&
          //userStatus["status"] != 1 &&
          //userStatus["status"] != 0 &&
          // userStatus["status"] != 2
        )
          response.message =responseMessage[responseCode.USER_REQUEST_SENT_APPROVAL];
            
      }

      if (
        params.status == "active" &&
        Object.keys(check_userid_exist).length != 0
      ) {
        if (
          userStatus["status"] != 0 &&
          (userStatus["dispute_raised"] == 0 ||
            userStatus["dispute_raised"] == 3)
        ) {
          if (userStatus["block_type"] != 3) {
            // direct change status in cp_user table to active
            let unblockToUpdate = {
              userId: check_userid_exist["user_id"],
              status: 0,
              unblockTime: moment().unix(),
              unblockAdminName: params.adminName,
              unblockRemarks: params.remarks,
              linuxModifiedOn: moment().unix(),
            };

            let unblockUser = await userBlockDao.update(query, unblockToUpdate);

            res = await userDao.update(query, { status });

            response.message =
              responseMessage[responseCode.USER_UNBLOCK_SUCCESSFUL];

            if (unblockUser && userStatus["block_type"] == 2) {
              /* send mail and sms to user */
              let emailData = {
                userId: check_userid_exist["user_id"],
                devName: constant.PERMANENT_UNBLOCK_EMAIL,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                  REFID: unblockUser,
                },
              };

              await Util.post(constant.SEND_EMAIL, emailData);
              // Send sms
              let smsData = {
                userId: check_userid_exist["user_id"],
                devName: constant.PERMANENT_UNBLOCK_SMS,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                  REFID: unblockUser,
                },
              };
              await Util.post(constant.SEND_SMS, smsData);
            }
          } else if (userStatus["block_type"] == 3) {
            // if permanent block send user request to super admin
            requestunblock = 2;
            unblockArray = {
              userId: check_userid_exist["user_id"],
              status: requestunblock,
              unblockAdminName: params.adminName,
              unblockRemarks: params.remarks,
              linuxModifiedOn: moment().unix(),
            };

            let unblockUser = await userBlockDao.update(query, unblockArray);

            let emailData = {
              userId: params.adminId,
              devName: constant.PERMANENT_UNBLOCK_EMAIL,
              templateData: {
                USERNAME: params.adminName,
                REFID: unblockUser,
              },
            };

            await Util.post(constant.SEND_EMAIL, emailData);

            response.message =
              responseMessage[responseCode.UNBLOCK_REQUEST_APPROVAL];
          }
        } else {
          if (
            userStatus["dispute_raised"] == 1 ||
            userStatus["dispute_raised"] == 2
          ) {
            response.message =
              responseMessage[responseCode.ALREADY_DISPUTED_USER];
          } else {
            /*
             *1) check if user is blocked or not
             *2) if user blocked add entry in cp_user block table with permanent block status
             *3) update table with new remarks for unblock and send request for unblock to admin
             *
             */

            if (check_userid_exist["status"] == "blocked") {
              blockArray = {
                userId: check_userid_exist["user_id"],
                blockType: 3,
                status: 3,
                blockTime: moment().unix(),
                blockAdminName: "system",
                reason: params.reason,
                remarks: "old block entry",
                linuxAddedOn: moment().unix(),
              };

              let blockuser = await userBlockDao.update(query, blockArray); // to be discussed

              if (blockuser) {
                requestunblock = 2;

                let unblockArray = {
                  userId: check_userid_exist["user_id"],
                  status: requestunblock,
                  unblockAdminName: params.adminName,
                  unblockRemarks: params.remarks,
                  linuxModifiedOn: moment().unix(),
                };

                let unblockUser = await userBlockDao.update(
                  query,
                  unblockArray
                );

                let emailData = {
                  userId: params.adminId,
                  devName: constant.PERMANENT_UNBLOCK_EMAIL,
                  templateData: {
                    USERNAME: params.adminName,
                    REFID: unblockUser,
                  },
                };

                await Util.post(constant.SEND_EMAIL, emailData);

                /* send request for approval and send email to amdin */
                response.message =
                  responseMessage[responseCode.UNBLOCK_REQUEST_APPROVAL];
              }
            } else if (check_userid_exist["status"] == "active") {
              response.message =
                responseMessage[responseCode.ACCOUNT_ALREADY_ACTIVE];
            }
          }
        }
      } else if (
        status == "block" &&
        // userStatus["status"] != 1 && // due to user not exist in cp_block_user
        //  userStatus["status"] != 3 &&
        Object.keys(check_userid_exist).length != 0
      ) {
        if (blockType == 3) {
          status = "blocked";
          updated_status = 3;
        } else if (blockType == 2) {
          status = "fixed blocked";
          updated_status = 1;
        } else if (blockType == 1) {
          status = "temp blocked";
          updated_status = 1;
        }

        let userToBlock = {
          userId: check_userid_exist["user_id"],
          blockType: parseInt(blockType),
          status: updated_status,
          startTime: (params.fromDate && moment(params.fromDate).unix()) || "",
          endTime: (params.toDate && moment(params.toDate).unix()) || "",
          blockTime: moment().unix(),
          blockAdminName: params.adminName,
          reason: params.reason,
          remarks: params.remarks,
          linuxAddedOn: moment().unix(),
          author:params.adminName
        };
        logger.info(userToBlock, "Data insertion for block user....");
        let blockuser = await userBlockDao.insert(userToBlock);
        logger.info("Block User Insertion......");

        if (blockuser) {
          if (blockType != 3) {
            let userinfo = {
              status: status,
            };
            res = await userDao.update(query, userinfo);

            response.message =
              responseMessage[responseCode.USER_BLOCK_SUCCESSFUL];
          } else if (blockType == 3) {
            response.message =
              responseMessage[responseCode.USER_ACCOUNT_SEND_APPROVAL];
          }
        }
        if (blockuser && blockType == 2) {
          // if user is permanent block it will go for approval first in that case sms and email not sent to user
          let uid = check_userid_exist["user_id"];

          if (res) {
            // send mail and sms
            if (params.reason == "User Request") {
              let emailData = {
                userId: uid,
                devName: constant.USER_REQUESTED_BLOCK_EMAIL,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                },
              };

              await Util.post(constant.SEND_EMAIL, emailData);

              // Send sms
              let smsData = {
                userId: uid,
                devName: constant.USER_REQUESTED_BLOCK_SMS,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                },
              };

              await Util.post(constant.SEND_SMS, smsData);
            } else {
              let smsData = {
                userId: uid,
                devName: constant.FIXED_BLOCK_SMS,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                },
              };
              await Util.post(constant.SEND_SMS, smsData);
              const startTime = (params.fromDate && moment(params.fromDate).unix()) || "";  
              const endTime = (params.toDate && moment(params.toDate).unix()) || "";
              const startMoment = moment.unix(startTime);
              const endMoment = moment.unix(endTime);
              const daysDiff = endMoment.diff(startMoment, 'days');
              let emailData = {
                userId: uid,
                devName: constant.FIXED_BLOCK_EMAIL,
                templateData: {
                  USERNAME: check_userid_exist["user_name"],
                  BLOCKREASON: params.reason,
                },
              };

              await Util.post(constant.SEND_EMAIL, emailData);
            }
          } else {
            response.message =
              responseMessage[responseCode.SOME_INTERNAL_ERROR];
          }
        }
      }
    } catch (error) {
      logger.error({
        err: error,
        methodName: "blockUser",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
      response.message = error.message;
    }
    return response;
  }
}
module.exports = new blockUserService();
