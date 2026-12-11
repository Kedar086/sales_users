'use strict';
const rawQuery = require('../dao-manager/raw-queries-dao')
const responseCode = require('../../utils/response-code');
const constants = require('../../utils/constants')
const utils=require('../../utils/utils');
const encryptDecryptUtil=require('../../utils/authbridge-encryption-decryption');
const moment=require('moment');
const {
    encrypt
} = require('../../utils/authbridge-encryption-decryption');

class documentVerification {
    async verifyDoc(obj,verificationType) {
        try {
           //encrypt data
           let encryptData=await encryptDecryptUtil.encrypt(obj);
           console.log("encryptData>>>>>>>>>>>>>>>>>",encryptData);
           let data={"requestData":encryptData}
           let url='';
           if(verificationType=='bank')
           {
             url=constants.BANK_ACCOUNT_VERIFICATION_URL;//'https://www.truthscreen.com/BankAccountVerificationApi';
           }
           else if(verificationType=='PAN'){
            url=constants.PAN_VERIFIACTION_URL;//'https://www.truthscreen.com/api/v2.2/idsearch';
           }else{
               return;
           }
           let responsedata=await utils.post(url, data,false,'application/json',constants.TruthScreenUserName);
           console.log("responsedata>>>>>>>>>>>>>>>>>",responsedata);
          let decryptData=  await encryptDecryptUtil.decrypt(responsedata.responseData);
         console.log("decryptData>>>>>>>>>>>>>>>>",(decryptData));
           return (decryptData);
        } catch (error) {
            console.log(error);
            throw error;
        }
    }


    async getUnapprovedPANInformation(request) {
        try {
            let currentTime=moment().unix();
            let lastOneHrtime =moment().subtract(1, 'hours').unix();
            let usersPANInformation=await rawQuery.getUnapprovedPANInformation(lastOneHrtime,currentTime);
            return usersPANInformation;
        } catch (error) {
            throw error;
        }
    }

    async sendEmail(emailData)
    {
        try{
            await utils.post(constants.SEND_EMAIL, emailData, true)
        }
        catch(error)
        {
            throw error;
        }
    }

}
module.exports = new documentVerification();