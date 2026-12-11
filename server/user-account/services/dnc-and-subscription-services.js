"use strict";
const { rawQueriesDao, userProfileDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const { response } = require("../../utils/utils");
const { updateSubscribeInfo, getUserNameInfo, getUserProfile, getUserInfo } = require("../dao-manager/raw-queries-dao");
const getUsername = require('../../unsubscribe/dao-manager/raw-queries-dao');
const responseMessage = require("../../utils/response-message");
const unsubscribeEmailQuery = require('../../unsubscribe/dao-manager/unsubscribe-mail-sms-dao');
const UpdateWebengageAttributesService = require("./update-webengage-attributes-service");

class DncAndSubscription {
  async updateDncStatus(params) {
    let { userId, status } = params;
    let responseObject = Util.response();
    try {
      
      const userProfile = await rawQueriesDao.getUserProfile(userId);
      const data = {};
      let dataTowebengage={}
      if (userProfile.is_dnc) {
        data.isDnc = `${status}`;
        data.linuxModifiedOn = parseInt(Date.now() / 1000);
        let query={
          userId:userId
        }
        const res = await userProfileDao.update(query,data);
        if (res) {
          responseObject = Util.response(responseCode.SUCCESS, {}, responseMessage[responseCode.DNC_SUCCESS_STATUS]) 
          dataTowebengage.status=params.status;
          dataTowebengage.userId=params.userId;
          dataTowebengage.mail=(params.status==1)?"unsubscribe":"subscribe";
          dataTowebengage.sms=(params.status==1)?"unsubscribe":"subscribe";
          this.updateEmailSMSDncPreference(dataTowebengage);         
        } else {
          responseObject = Util.response(responseCode.DNC_FAIL_STATUS)
        }
      } else {
        responseObject = Util.response(responseCode.USER_NOT_FOUND)
      }
    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async blockingPromotionalMail(params) {
    let { userId,  sms, mail, status } = params;
    let responseObject = Util.responseFormat();
    try {
      
      const userDetails = await getUserInfo(userId)
      const userName = userDetails.user_name
      const userinfo = await getUserNameInfo(userName)
      console.log(userinfo)
      var data = {};
      if (userinfo["user_name"] != userName) {
        var uname = userName;
        if (uname != "" && status != "") {
          
            var dncData = await getUserProfile(userId)
            if (dncData) {
              data.isDnc = `${status}`;
              let updateDnc= await userProfileDao.update({userId:userId},data);
              if (updateDnc) {
                responseObject = Util.response(responseCode.SUCCESS, {}, responseMessage[responseCode.DNC_SUCCESS_STATUS]);  
              } else {
                responseObject = Util.response(responseCode.DNC_FAIL_STATUS)
              }
            } else {
              responseObject = Util.response(responseCode.USER_NOT_FOUND)
            }
            
        }

        var block_info;
        if (mail == "subscribe" && sms == "") {
          block_info = {
            user_name: userName,
            mail: mail,
            added_on: moment().format(),
          };
          
        } else if (sms == "subscribe" && mail == "") {
          block_info = {
            user_name: userName,
            sms: sms,
            added_on:  moment().format(),
          };
          
        } else if (mail == "unsubscribe" && sms == "") {
          block_info = {
            user_name: userName,
            mail: mail,
            added_on:  moment().format(),
          };
          
        } else if (sms == "unsubscribe" && mail == "") {
          block_info = {
            user_name: userName,
            sms: sms,
            added_on:  moment().format(),
          };

        } else if (mail == "subscribe" && sms == "subscribe") {
          block_info = { user_name: userName, added_on:  moment().format() };

        } else if (mail == "unsubscribe" && sms == "subscribe") {
          block_info = {
            user_name: userName,
            mail: mail,
            added_on:  moment().format(),
          };        
          
        } else if (mail == "subscribe" && sms == "unsubscribe") {
          block_info = {
            user_name: userName,
            sms: sms,
            added_on:  moment().format(),
          };          
        } else if (mail == "unsubscribe" && sms == "unsubscribe") {
          block_info = {
            user_name: userName,
            mail: mail,
            sms: sms,
            added_on:  moment().format(),
          };          
        }

        await rawQueriesDao.insertTable("cp_unsubscribe_mail_sms", block_info,"cardPlayPool");
       // response.message = "Insert Successfully";

      } else if (mail == "subscribe" && sms == "") {
        await updateSubscribeInfo(userName, "subscribe", userinfo["sms"]);
        
      } else if (sms == "subscribe" && mail == "") {
        await updateSubscribeInfo( userName, userinfo["mail"], "subscribe");
        
      } else if (mail == "unsubscribe" && sms == "") {
        await updateSubscribeInfo( userName, "unsubscribe", userinfo["sms"]);
        
      } else if (sms == "unsubscribe" && mail == "") {
        await updateSubscribeInfo( userName, userinfo["mail"], "unsubscribe");
        
      } else if (mail == "subscribe" && sms == "subscribe") {
        await updateSubscribeInfo( userName, "subscribe", "subscribe");
        
      } else if (mail == "unsubscribe" && sms == "subscribe") {
        await updateSubscribeInfo( userName, "unsubscribe", "subscribe");
        
      } else if (mail == "subscribe" && sms == "unsubscribe") {
        await updateSubscribeInfo( userName, "subscribe", "unsubscribe");
        
      } else if (mail != "subscribe" && sms != "subscribe") {
        await updateSubscribeInfo( userName, "unsubscribe", "unsubscribe");
        
      }
      let dataTowebengage={}
      dataTowebengage.userId=params.userId;
      dataTowebengage.sms=params.sms;
      dataTowebengage.email=params.email;
      dataTowebengage.status=params.status;
      this.updateEmailSMSDncPreference(dataTowebengage);
      responseObject.code = responseCode.SUCCESS;
    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async updateEmailSMSDncPreference(requestObj) {
    let responseObj = {
        code: responseCode.SUCCESS,
        data: {},
        message: ''
    };
    let query = {
        userName : 0,
    };
    let data = {
        addedOn: parseInt(Date.now()/1000)*1000
    }

    try {
        if(requestObj && requestObj.userId > 0){
            query.userName = await getUsername.getUserNameByUserId(requestObj.userId);
            data.userName = query.userName;
        }else{
            throw new Error("User Id is missing.");
        }
        let systemAttributes={},customAttributes={};
        if(requestObj.mail){
            data.mail = requestObj.mail;
            if(requestObj.mail == 'subscribe'){
              systemAttributes.emailOptIn = true;
            }else if (requestObj.mail == 'unsubscribe'){
              systemAttributes.emailOptIn = false;
            }
        }

        if(requestObj.sms){
            data.sms = requestObj.sms;
            if(requestObj.sms == 'subscribe'){
              systemAttributes.smsOptIn = true;
            }else if (requestObj.sms == 'unsubscribe'){
              systemAttributes.smsOptIn = false;
            }
        }
        customAttributes ={
          crm_call_allowed :requestObj.status == 1 ? false: true
        }
        // webEngageData['attributes']['crm_call_allowed'] = requestObj.status == 1 ? true: false;
        let userId=requestObj.userId;
         await unsubscribeEmailQuery.updateOrCreate(query,data);
        let webEngageData= {
          userId,
          customAttributes,
          systemAttributes
      }
        if(responseObj.code == 200){
          await UpdateWebengageAttributesService.updateUsersWebengageAttributes(webEngageData);
           // await Util.postAttributes(constant.WEBENAGE_ATTRIBUTE_API_URL,webEngageData);
        }
    } catch(error) {
       console.log(error);
    }

    return responseObj;
}

}


module.exports = new DncAndSubscription();
