"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const rawQueriesDao = require("../dao-manager/raw-queries-dao");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");

const duplicateUser = async ({ userId }) => {
  let response = Util.responseFormat();
  try {
    if (!userId) {
      throw new Error("Please send all the required fields");
    }

    let userColumns = [
          {"header":"user Id","key":"user_id","type":"string","isVisible":true},
          {"header":"User Name","key":"user_name","type":"string","isVisible":true},
          {"header":"Password","key":"password","type":"string","isVisible":true},
          {"header":"IP Address","key":"ip_address","type":"string","isVisible":true},
          {"header":"Added On","key":"added_on","type":"dateTime","isVisible":true},
          {"header":"Modified On","key":"modified_on","type":"dateTime","isVisible":true},
          {"header":"status","key":"status","type":"string","isVisible":true},
        ]   

    let deviceColumns = [
        {"header":"user Id","key":"user_id","type":"string","isVisible":true},
        {"header":"User Name","key":"user_name","type":"string","isVisible":true},
        {"header":"Device_id","key":"device_id","type":"string","isVisible":true},
        {"header":"Added On","key":"added_on","type":"dateTime","isVisible":true},
        {"header":"Modified On","key":"modified_on","type":"dateTime","isVisible":true},
        {"header":"status","key":"status","type":"string","isVisible":true},
      ]        
    

    let cardInfoColumns = [
        {"header":"user Id","key":"user_id","type":"string","isVisible":true},
        {"header":"User Name","key":"user_name","type":"string","isVisible":true},
        {"header":"Cardnumber ","key":"cardnumber","type":"string","isVisible":true},
        {"header":"IP Address","key":"ip_address","type":"string","isVisible":true},
        {"header":"Added On","key":"added_on","type":"dateTime","isVisible":true},
       
      ]
  
    response.data.user_info = {}
    response.data.user_info.list = []
    response.data.user_info.columns = {}
    response.data.user_info.columns = userColumns
    response.data.device_id =  {}
    response.data.device_id.list =  []
    response.data.device_id.columns = {}
    response.data.device_id.columns = deviceColumns
   
    // Fetching user details    
    const userList = await rawQueriesDao.getUserInfo(userId)
    const user = userList;
   

    //if (user.length > 0) {
      // Fetching duplicate user details      
      const duplicate = await rawQueriesDao.getDuplicateUsers(user.password, user.ip_address)
      console.log(duplicate)
      if (duplicate.length > 0) {
        console.log("pushing data to user list")
        response.data.user_info.list = duplicate
      } else {
        response.data.user_info.list = 0;
      }

     
      const deviceID = await rawQueriesDao.getDuplicateUsersByDeviceId(user.device_id)
      console.log(deviceID)
      if(deviceID.length > 0){
        console.log("pushing data to device id list")
         response.data.device_id.list = deviceID
      } else {
        response.data.device_id.list= 0;
      }
    //}

    // check users based on card number
    response.data.usercard_info = {};
    response.data.usercard_info.list = [];
    response.data.usercard_info.columns = {};
    response.data.usercard_info.columns = cardInfoColumns

    

    var userCardNumberList = await rawQueriesDao.getDuplicateUsersByCardNumber(userId)
    
    console.log(userCardNumberList)
    if (userCardNumberList.length > 0) {
        console.log("ins")
      for (let cardNumber of userCardNumberList) {
        if (cardNumber.cardnumber != 0) {         
          const userCardInfoList = await rawQueriesDao.getAccountHistoryByCardnumber(cardNumber.cardnumber)
          console.log(userCardInfoList)
          if (userCardInfoList.length > 0) {
            for (let userCardInfo of userCardInfoList) {
              // const duplicateCardUserInfoQuery = `select * from cp_user where user_id = ${userCardInfo.user_id}`;
              // const [[duplicateCardUserInfo]] = await cardPlayPool.query(
              //   duplicateCardUserInfoQuery
              // );
              const duplicateCardUserInfo = await rawQueriesDao.getUserInfo(userCardInfo.user_id)
              console.log(duplicateCardUserInfo)
              const cardDetailInfo = {
                user_id : userCardInfo.user_id,
                user_name: duplicateCardUserInfo["user_name"],
                ip_address: duplicateCardUserInfo["ip_address"],
                added_on: duplicateCardUserInfo["added_on"],
                cardnumber: cardNumber.cardnumber,
              };
              response.data.usercard_info.list.push(cardDetailInfo);
            }
          }
        }
      }

       /* const cardDetailInfo = {
          userName: userCardNumberList["user_name"],
          ip_address: userCardNumberList["ip_address"],
          registrationdate: userCardNumberList["added_on"],
        };
       } response.data.usercard_info.push(userCardNumberList);*/
    }
    
  } catch (error) {
    logger.error({
      err: error,
      methodName: "duplicateUser",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = duplicateUser;
