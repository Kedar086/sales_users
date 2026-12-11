"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const fs = require("fs");
const {
  updateUserBlockStatus,
  updateBlockUser,
  insertUserProfileRemarks,
  getUserInfo,
} = require("../dao-manager/raw-queries-dao");
const { userBlockDao, userProfileRemarks} = require("../dao-manager");
const constant = require("../../utils/constants");
const responseCode = require("../../utils/response-code");

const userBlockApprove = async ({
  userId,
  action,
  cancellationReason,
  blockType,
  blockReason,
  adminId,
  adminName,
}) => {
  let response = Util.responseFormat();
  try {
    // Fetching user details
    // const userQuery = `select * from cp_user where ${
    //   isNaN(Number(user_id)) ? "user_name" : "user_id"
    // } = "${user_id}"`;
    // const [[user]] = await cardPlayPool.query(userQuery);
    const user = await getUserInfo(userId);
    if (!user) throw new Error("User not found");

    // // Fetching admin details
    // const adminQuery = `select * from cp_user where ${
    //   isNaN(Number(adminId)) ? "user_name" : "user_id"
    // } = "${adminId}"`;
    // const [[admin]] = await cardPlayPool.query(adminQuery);
    // if (!admin) throw new Error("Admin not found");
    let query = {
      userId: parseInt(userId),
    };
    const blockingProcessLog = [
      {
        code: "code#206",
        username: user.user_name,
        reason: blockReason,
        blockType,
        admin: adminName,
        action,
        date: new Date().toLocaleString(),
      },
    ];

    if (action === "approve") {
      const approveLog = {
        code: "code#207",
        username: user.user_name,
        reason: blockReason,
        blockType,
        admin: adminName,
        date: new Date().toLocaleString(),
      };
      blockingProcessLog.push(approveLog);

      const userInfo = {};
      let st;
      if (Number(blockType) === 3) {
        userInfo.status = "blocked";
        st = "blocked"; // for log purpose only
      } else if (Number(blockType) === 2 || Number(blockType) === 4) {
        userInfo.status = "active"; //incase of unblocked approve
        st = "active"; // for log purpose only
      }

      const logBeforeUpdate = {
        code: "code#208",
        username: user.user_name,
        reason: blockReason,
        blockType,
        admin: adminName,
        status: st,
        date: new Date().toLocaleString(),
      };
      blockingProcessLog.push(logBeforeUpdate);

      // update cp_user with block status
      // const userBlockQuery = `update cp_user set status = "blocked" where user_id = "${user.user_id}"`;
      // await cardPlayPool.query(userBlockQuery);
      await updateUserBlockStatus(userId,userInfo.status);
      const logAfterUpdate = {
        code: "code#209",
        username: user.user_name,
        reason: blockReason,
        blockType,
        admin: adminName,
        status: st,
        date: new Date().toLocaleString(),
        no_of_affected_rows: 1,
      };

      blockingProcessLog.push(logAfterUpdate);

      let approveUpdate;
      if (true) {
        if (Number(blockType) === 3) {
          //approve blocked user

          approveUpdate = {
            userId: user.user_id,
            status: 1,
            approvedBy: adminId,
            linuxModifiedOn: parseInt(Date.now() / 1000),
            startTime: moment().unix(),
            blockTime: moment().unix(),         
          };
        } else if (Number(blockType) === 2) {
          approveUpdate = {
            userId: user.user_id,
            status: 0,
            linuxModifiedOn: parseInt(Date.now() / 1000),
            unblockRemarks:
              "Approved|" +
              adminName +
              "|unblock request approved|" +
              moment().unix(),
            endTime: parseInt(Date.now() / 1000),
            unblockTime: parseInt(Date.now() / 1000),
          };
        } else if (Number(blockType) === 4) {
          approveUpdate = {
            userId: user.user_id,
            status: 0,
            linuxModifiedOn: parseInt(Date.now() / 1000),
            unblockRemarks:
              "Approved|" +
              adminName +
              "|unblock request approved|" +
              moment().unix(),
            disputeRaised: 2,
            endTime: parseInt(Date.now() / 1000),
            unblockTime: parseInt(Date.now() / 1000),
          };
        }
        logger.info(approveUpdate,"approveUpdate.....");
        const blockUser = await userBlockDao.update(query, approveUpdate);
        
        if (blockUser) {
          let data = {};
          data.status = true;
          if (Number(blockType) === 3) {
            data["msg"] = responseCode.BLOCK_USER_CANCEL_SUCCESSFUL;
          } else if (Number(blockType) == 2 || Number(blockType) == 4) {
            data["msg"] = responseCode.UNBLOCK_USER_CANCEL_SUCCESSFUL; //incase of unblocked approve
            if (Number(blockType) === 4) {
              // Fetching user profile details
              // const userProfileQuery = `select * from cp_user_profile where user_id = ${user.user_id}`;
              // const [[userProfile]] = await cardPlayPool.query(
              //   userProfileQuery
              // );

              // Send email
              let emailData = {
                email: user.email,
                devName: constant.BLOCK_DISPUTE_REJECT_EMAIL,
                templateData: {
                  USERNAME: user.user_name,
                  REFID: blockUser,
                },
              };

              await Util.post(constant.SEND_EMAIL, emailData);

              // Send sms
              let smsData = {
                userId: user.user_id,
                devName: constant.BLOCK_DISPUTE_REJECT_SMS,
                templateData: {
                  USERNAME: user.user_name,
                  REFID: blockUser,
                },
              };
              await Util.post(constant.SEND_SMS, smsData);
            }
          } else {
            let dataArray = {
              code: "code#204",
              username: user.user_id,
              status: "fail",
              remarks:
                cancellationReason + adminName + "|unblock request rejected",
              reason: "reason: " + cancellationReason,
              block_type: blockType,
              dispute_raised: "dispute_raised:3",
              comment: "",
              userDBstatus: "userDBstatus:",
              admin: adminName,
              action: action,
              date: moment().format(),
              no_of_affected_rows: "",
              unblock_time: moment().format(),
            };
            blockingProcessLog.push(dataArray);
            throw new Error("Some error occured");
          }
        }
      }

      let logs = JSON.stringify(blockingProcessLog);
      fs.writeFileSync(`./blocking_process_${Date.now()}.txt`, logs);
    } else if (action === "cancel") {
      let dataArray = {
        code: "code#201",
        username: user.user_id,
        status: "fail",
        remarks: cancellationReason + adminName + "|unblock request rejected",
        reason: "reason: " + cancellationReason,
        block_type: blockType,
        dispute_raised: "dispute_raised:3",
        comment: "",
        userDBstatus: "userDBstatus:",
        admin: adminName,
        action: action,
        date: moment().format(),
        no_of_affected_rows: "",
        unblock_time: moment().format(),
      };
      blockingProcessLog.push(dataArray);
      let updated_block_status;
      if (cancellationReason !== "") {
        if (blockType === 3) {
          updated_block_status = 0;
        } else if (blockType == 2 || blockType == 4) {
          updated_block_status = 1; //incase of unblocked approve
        }
        let userBlockCancel = {
          userId: user.user_id,
          approvedBy: adminName,
          status: updated_block_status,
          unblockTime: moment().format(),
          unblockAdminName: adminName,
          linuxModifiedOn: parseInt(Date.now() / 1000),
          unblockRemarks:
          cancellationReason + "|" + adminName + "|unblock request rejected",
          disputeRaised: 3,
        };
        // before updating cp_user_block table
         dataArray = {
          code: "code#202",
          username: user.user_id,
          status: updated_block_status,
          remarks:
            "remarks:unblock_remarks:" +
            cancellationReason +
            "|" +
            adminName +
            "|unblock request rejected",
          reason: "reason:" + cancellationReason,
          block_type: blockType,
          dispute_raised: "dispute_raised:3",
          userDBstatus: "",
          admin: adminName,
          action: action,
          date: moment().unix(),
          unblock_time: moment().unix(),
        };
        logger.info(userBlockCancel,"userBlockCancel.....");
        let blockUser= await userBlockDao.update(query, userBlockCancel);
        // after updating cp_user_block table
        dataArray = {
          code: "code#203",
          username: user.user_id,
          status: updated_block_status,
          remarks:
          cancellationReason + "|" + adminName + "|unblock request rejected",
          reason: cancellationReason,
          block_type: blockType,
          dispute_raised: "dispute_raised:3",
          admin: adminName,
          action: action,
          date: moment().unix(),
          unblock_time: moment().unix(),
        };
        blockingProcessLog.push(dataArray);

        // insert user profile remarks with block status
        let linuxModifiedOn = parseInt(Date.now() / 1000);
        let addedOn = moment().format();
        let obj={
          userId,cancellationReason,
          linuxModifiedOn,
          addedOn,
          author:adminName || "",
          remarks:cancellationReason

        }
        // await insertUserProfileRemarks(userId, cancellationReason, adminId);
        await userProfileRemarks.insert(obj)

        // let remarksInsertQuery =
        //   "INSERT INTO `cp_user_profile_remarks`(`user_id`, `remarks`, `reason`, `author`, `desired_status`, `added_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?)";
        // await cardPlayPool.query(remarksInsertQuery, {
        //   replacements: [
        //     user.user_id,
        //     cancellation_reason,
        //     "unblock request rejected",
        //     adminName,
        //     moment().format(),
        //     "block",
        //     moment().format(),
        //     parseInt(Date.now() / 1000),
        //   ],
        // });

        let data = {};
        if (blockUser) {
          data["status"] = true;
          if (blockType == 3) {
            data["msg"] = responseCode.BLOCK_USER_CANCEL_SUCCESSFUL;
          } else if (blockType == 2 || blockType == 4) {
            data["msg"] = responseCode.UNBLOCK_USER_CANCEL_SUCCESSFUL; //incase of unblocked approve
            if (blockType == 4) {
              // // Fetching user profile details
              // const userProfileQuery = `select * from cp_user_profile where user_id = ${user.user_id}`;
              // const [[userProfile]] = await cardPlayPool.query(
              //   userProfileQuery
              // );

              // Send email

              let emailData = {
                email: user.email,
                devName: constant.BLOCK_DISPUTE_REJECT_EMAIL,
                templateData: {
                  USERNAME: user.user_name,
                  REFID: blockUser,
                },
              };

              await Util.post(constant.SEND_EMAIL, emailData);

              // Send email

              let smsData = {
                userId: user.user_id,
                devName: constant.BLOCK_DISPUTE_REJECT_SMS,
                templateData: {
                  USERNAME: user.user_name,
                  REFID: blockUser,
                },
              };
              await Util.post(constant.SEND_SMS, smsData);
            } else {
              let dataArray = {
                code: "code#205",
                username: user.user_id,
                status: "fail",
                remarks:
                  cancellationReason + adminName + "|unblock request rejected",
                reason: "reason: " + cancellationReason,
                block_type: blockType,
                dispute_raised: "dispute_raised:3",
                comment: "",
                userDBstatus: "userDBstatus:",
                admin: adminName,
                action: action,
                date: moment().unix(),
                no_of_affected_rows: "",
                unblock_time: moment().unix(),
              };
              blockingProcessLog.push(dataArray);
              throw new Error("Some error occured");
            }
          }
        }
      }
    }
  } catch (error) {
    logger.error({
      err: error,
      methodName: "userBlockApprove",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
    response.status = false;
  }
  return response;
};

module.exports = userBlockApprove;
