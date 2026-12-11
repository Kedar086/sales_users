"use strict";
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const responseMessage = require('../../utils/response-message');

class blockedChatServices {
  async blockedChatUsersList() {
    let responseObject = Util.responseFormat();
    try {

      let headerColumns = [
        { "header": "User Name", "key": "userName", "type": "string", "isVisible": true },
        { "header": "Blocked_till", "key": "blocked_till", "type": "dateTime", "isVisible": true }
      ]
      const data = await rawQueriesDao.getBlockedChatUsersList();
      responseObject.code = responseCode.SUCCESS;
      responseObject.data.columns = headerColumns;
      responseObject.data.list = data;

    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async blockUnblockUserChat(params) {
    let { userId, status, game, dateTill } = params;
    let responseObject = Util.responseFormat();
    try {

      const [userChatBlockedInfo] = await rawQueriesDao.getTable("cardplayPokerPool",
        "cp_user_chat_block",
        {
          "user_id =": userId,
        }
      );
      if (!userChatBlockedInfo && status == 'block') {
        await rawQueriesDao.insertTable("cp_user_chat_block", {
          user_id: userId,
          date_time: dateTill
        },"cardplayPokerPool");
        responseObject.message = responseMessage[responseCode.USER_CHAT_UPDATED_SUCCESS];
      }
      else if (userChatBlockedInfo && status == 'block') {
        await rawQueriesDao.updateTable("cp_user_chat_block",
          { date_time: dateTill },
          { "user_id =": userId },"cardplayPokerPool");
        responseObject.message = responseMessage[responseCode.USER_CHAT_UPDATED_SUCCESS];
      }
      else if (userChatBlockedInfo && status == 'unblock') {
        await rawQueriesDao.deleteUnblockedChatUser(userId);
        responseObject.message = responseMessage[responseCode.USER_CHAT_UPDATED_SUCCESS];
      }
      else if (!userChatBlockedInfo && status == 'unblock') {
        responseObject.message = responseMessage[responseCode.USER_ALREADY_ACTIVE];
      }
      responseObject.code = responseCode.SUCCESS;
    } catch (error) {
      throw error;
    }
    return responseObject;
  }
}
module.exports = new blockedChatServices();
