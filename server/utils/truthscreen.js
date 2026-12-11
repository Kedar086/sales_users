'use strict';
const utils = require('./utils');
const logger = require('./logger').logger;
const path = require('path');
const constants = require('./constants');
const encryptDecryptUtil=require('./authbridge-encryption-decryption');


module.exports = class TruthScreen {
    static async verifyDoc(obj,verificationType) {
        try {
           //encrypt data
            let encryptData = encryptDecryptUtil.encrypt(obj);
            let data = {
                "requestData" : encryptData 
            }
            let url = '';
            if(verificationType == 'bank'){
                url=constants.BANK_ACCOUNT_VERIFICATION_URL;//'https://www.truthscreen.com/BankAccountVerificationApi';
            } else if(verificationType == 'PAN'){
                url=constants.PAN_VERIFIACTION_URL;//'https://www.truthscreen.com/api/v2.2/idsearch';
            } else {
               return;
            }
            let responsedata = await utils.post(url, data,false,'application/json',constants.TruthScreenUserName);
            let decryptData = encryptDecryptUtil.decrypt(responsedata.responseData);
           return (decryptData);
        } catch (error) {
            logger.error({
                err: error,
                stack: error.stack,
                methodName: 'verifyDoc',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }
};


/**********************/
if (require.main === module) {
    (async function () {
  
    })()
}