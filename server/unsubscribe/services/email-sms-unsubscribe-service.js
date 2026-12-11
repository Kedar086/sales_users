const unsubscribeEmailQuery = require('../dao-manager/unsubscribe-mail-sms-dao');
const getUsername = require('../dao-manager/raw-queries-dao');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const constant = require('../../utils/constants');

class EmailSMSUnscribeService {
    async updateEmailSMSUnscribePreference(requestObj) {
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
        let webEngageData = {};
        webEngageData.attributes = {};

        try {
            if(requestObj && requestObj.userId > 0){
                query.userName = await getUsername.getUserNameByUserId(requestObj.userId);
                data.userName = query.userName;
                webEngageData['userId'] = requestObj.userId;
            }else{
                throw new Error("User Id is missing.");
            }
            if(requestObj.mail){
                data.mail = requestObj.mail;
                if(requestObj.mail == 'subscribe'){
                    webEngageData['attributes']['email_opt_in'] = true;
                }else if (requestObj.mail == 'unsubscribe'){
                    webEngageData['attributes']['email_opt_in'] = false;
                }
            }
            if(requestObj.sms){
                data.sms = requestObj.sms;
                if(requestObj.sms == 'subscribe'){
                    webEngageData['attributes']['sms_opt_in'] = true;
                }else if (requestObj.sms == 'unsubscribe'){
                    webEngageData['attributes']['sms_opt_in'] = false;
                }
            }
            if(requestObj.smsReason){
                data.smsReason = requestObj.smsReason;
            }
            webEngageData['attributes']['crm_call_allowed'] = true;
            responseObj.data = await unsubscribeEmailQuery.updateOrCreate(query,data);
            if(responseObj.code == 200){
                Util.postAttributes(constant.WEBENAGE_ATTRIBUTE_API_URL,webEngageData);
            }
        } catch(error) {
            throw error;
        }

        return responseObj;
    }
}

module.exports = new EmailSMSUnscribeService();