"use strict";
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const responseMessage = require("../../utils/response-message");
const logger = require("../../utils/logger").logger;
class blockRedeemServices {
  async blockRedeemUsersList() {
    let responseObject = Util.responseFormat();
    try {
      let systemColumns = [
        {
          header: "User Name",
          key: "userName",
          type: "string",
          isVisible: true,
        },
        {
          header: "Modified On",
          key: "modifiedOn",
          type: "dateTime",
          isVisible: true,
        },
      ];
      let adminColumns = [
        {
          header: "User Name",
          key: "userName",
          type: "string",
          isVisible: true,
        },
        { header: "Remarks", key: "remarks", type: "string", isVisible: true },
        {
          header: "Author Name",
          key: "authorUserName",
          type: "string",
          isVisible: true,
        },
        {
          header: "Reason For Block",
          key: "reason",
          type: "string",
          isVisible: true,
        },
        {
          header: "Modified On",
          key: "modifiedOn",
          type: "dateTime",
          isVisible: true,
        },
      ];
      const data = await rawQueriesDao.getBlockRedeemUsersList();
      let system_blocked_array = [];
      let admin_blocked_array = [];
      for (let element of data) {
        element.modifiedOn = moment(element.modifiedOn).format(
          "YYYY-MM-DD HH:mm:ss");
        if (!element.authorUserName) {
          let obj={};
          obj.userName=element.userName;
          obj.modifiedOn=element.modifiedOn
          system_blocked_array.push(obj);
        } else {
          admin_blocked_array.push(element);
        }
      }
      responseObject.code = responseCode.SUCCESS;
      responseObject.data.systemBlockedListColumns = systemColumns;
      responseObject.data.adminBlockedListColumns = adminColumns;
      responseObject.data["systemBlockedList"] = system_blocked_array;
      responseObject.data["adminBlockedList"] = admin_blocked_array;
    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async blockUnblockUserRedeem(params) {
    let { userId, status, reason, remarks, adminId } = params;
    let responseObject = Util.responseFormat();
    try {
      const [userRedeemInfo] = await rawQueriesDao.getTable(
        "cardPlayPool",
        "cp_redeemption_block",
        {
          "user_id =": userId,
        }
      );
      if (!userRedeemInfo) {
        await rawQueriesDao.insertTable(
          "cp_redeemption_block",
          {
            user_id: userId,
            status,
            remarks,
            reason,
            author_id: adminId,
          },
          "cardPlayPool"
        );
        responseObject.message = responseMessage[responseCode.REDEEM_SUCCESS];
      } else {
        await rawQueriesDao.updateTable(
          "cp_redeemption_block",
          { status, remarks, reason, author_id: adminId },
          { "user_id =": userId },
          "cardPlayPool"
        );
        responseObject.message = responseMessage[responseCode.REDEEM_SUCCESS];
      }
      responseObject.code = responseCode.SUCCESS;
    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async downloadBlockedUserList(type) {
    let responseObject = Util.responseFormat();
    try {
      const data = await rawQueriesDao.getBlockRedeemUsersList();
      let downloadArray = [];
      if (type == "SystemBlocked") {
        for (let element of data) {
          
          if (!element.authorUserName) {
            let obj={};
            element.modifiedOn = moment(element.modifiedOn).format(
            "YYYY-MM-DD HH:mm:ss");
            obj.userName=element.userName;
            obj.modifiedOn=element.modifiedOn
            downloadArray.push(obj);
          }
        }
      } else if (type == "AdminBlocked") {
        for (let element of data) {
          element.modifiedOn = moment(element.modifiedOn).format(
            "YYYY-MM-DD HH:mm:ss");
          if (element.userName) {
            downloadArray.push(element);
          }
        }
      }
      logger.info("downloadArray",downloadArray);
      responseObject.data = downloadArray;
    } catch (error) {
      throw error;
    }
    return responseObject;
  }
}
module.exports = new blockRedeemServices();
