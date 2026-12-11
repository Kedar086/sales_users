"use strict";
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const { logger } = require("../../utils/logger");
const path = require("path");
const moment = require("moment");
const {
  getUserProfile,
  addUserRemarks,
  markusernumber,
} = require("../dao-manager/raw-queries-dao");
const userprofiledao = require("../dao-manager/user-profile-dao");
const userProfileRemarksDao=require("../dao-manager/user-profile-remarks-dao");

const markUserWrongWithBulkService = async (files, requestBody) => {
  let responseObject = Util.responseFormat();
  try {
    const { adminId, adminName } = requestBody;
   
    let csvData = [];
    csvData = await Util.getCsvData(files);
    if (!(csvData.length > 0)) {
      return (responseObject = Util.responseFormat(
        responseCode.INVALID_REQUEST_PARAMS,
        {},
        responseMessage[responseCode.CSV_IS_NOT_VALID]
      ));
    }

    logger.info("csv Data : ", csvData[0]);

    // i use for total numberOfIteration
    // j Use for how many rows affected
    // k use for ==> 1. when row will not affected( data already up to date we are tyring to insert same data in a column)
    let i = 0;
    let j = 0;
    let k = 0;
    let checkkeys = Object.keys(csvData[0]);
    // validate csv file( csv file contains two column or not )
    if (checkkeys.length != 2) {
      return (responseObject = Util.response(responseCode.INVALID_FILE_TYPE));
    }

    // validate csv file( csv file contains two column, userId and numberType or not)
    if (checkkeys[0] != "userId" || checkkeys[1] != "numberType")
      return (responseObject = Util.response(responseCode.INVALID_FILE_TYPE));

    let invalidUser = [];
    for (let line of csvData) {
      i++;
      if (line.userId == "null" || line.userId == "" || !line.userId) {
        return;
      }
      let res = await updateWrongNumber(
        line.userId,
        line.numberType,
        adminId,
        adminName
      );
      if (res == "invalid") {
        invalidUser.push(line.userId);
      } else if (res == "Primary NA" || res == "Alternate NA") {
        invalidUser.push(line.userId);
      } else {
        if (res.affectedRows > 0) j++;
        else k++;
      }
    }

    let message = "";
    if (j > 0) {
      message = `${j} ${responseMessage[responseCode.USER_UPDATE]}`;
    }
    if (invalidUser.length > 0) {
      message += ` userID ${invalidUser}, ${
        responseMessage[responseCode.USER_INFORMATION_NOT_UPDATED]
      }`;
    }
    if (message != "") {
      responseObject = Util.responseFormat(responseCode.SUCCESS, {}, message);
    } else {
      responseObject = Util.responseFormat(
        responseCode.SUCCESS,
        {},
        responseMessage[responseCode.SUCCESS]
      );
    }
  } catch (error) {
    responseObject.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "markUserWrongWithBulkService",
      fileName: path.basename(__filename),
    });
  }
  logger.info("responceObject : ", responseObject);
  return responseObject;
};


//---------------------service to mark user number wrong by id--------------------------//
const markUserbyIdService = async (userId, numberType, adminId, adminName) => {
  let response = Util.responseFormat();

  try {
    let result = await updateWrongNumber(
      userId,
      numberType,
      adminId,
      adminName
    );
    response = Util.response(
      responseCode.SUCCESS,
      {},
      responseMessage[responseCode.SUCCESS]
    );
  } catch (error) {
    response.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "markUserbyIdService",
      fileName: path.basename(__filename),
    });
  }
  return response;
};

//---------------------method to update wrong number in the data------------------//
const updateWrongNumber = async (userId, numberType, adminId, adminName) => {
  let response = Util.responseFormat();
  try {
    let result = "invalid";
    let remarks = "";
    if (userId) {
      let userProfileInfo = await getUserProfile(userId);
      let profileInfo = {};
      if (
        (!userProfileInfo.mobile ||
          userProfileInfo.mobile == "" ||
          userProfileInfo.mobile == "NULL") &&
        numberType == 1
      ) {
        return "Primary NA";
      } else if (
        (!userProfileInfo.alternate_number ||
          userProfileInfo.alternate_number == "" ||
          userProfileInfo.alternate_number == "NULL") &&
        numberType == 2
      ) {
        return "Alternate NA";
      } else if (numberType == 1) {
        // primary number
        profileInfo["primary_wrong_number"] = "1";
        remarks = "Primary number mark as wrong by " + adminId;
      } else if (numberType == 2) {
        // alternate number
        profileInfo["alternate_wrong_number"] = "1";
        remarks = "Alternate number mark as wrong by " + adminId;
      } else {
      }
      let user_remark = {
        userId: userId,
        remarks: remarks,
        author: adminName,
        addedOn: new Date(),
        linuxModifiedOn: moment().unix(),
      };
    
    let aok=await userProfileRemarksDao.insert(user_remark);
      let query = {
        userId: userId,
      };
      if (profileInfo.primary_wrong_number == 1) {
        result = await userprofiledao.update(query, { primaryWrongNumber: 1 });
      } else if (profileInfo.alternate_wrong_number == 1) {
        result = await userprofiledao.update(query, { altenateWrongNumber: 1 });
      }

      return result;
    }
  } catch (error) {
    response.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
      err: error,
      methodName: "UpdateWrongNumber",
      fileName: path.basename(__filename),
    });
  }
  return response;
};

module.exports = {
  markUserWrongWithBulkService,
  markUserbyIdService,
  updateWrongNumber,
};
