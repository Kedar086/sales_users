'use strict';
const rawQuery = require('../dao-manager/raw-queries-dao')
const responseCode = require('../../utils/response-code');
const constants = require('../../utils/constants')
const utils = require('../../utils/utils')
const verification = require('../../utils/truthscreen')
const moment=require('moment');
const logger = require('../../utils/logger').logger;
const path = require('path');
class userBankingDetails {
    async userBankAccountverification(request) {
        console.log("userBankAccountverification  cron");
        let response  = utils.responseFormat()
        try {         
            let verificationType = 'bank';
            let resArr=[];
            const userAccount = await this.getUserBankingInformationRecord();
        
            let emailData = {};
            let cancelRedeemObj={};

            if (userAccount && userAccount != null) {

                for (let i = 0; i < userAccount.length; i++) {
                    let currentAccount = userAccount[i];
                    let userfullName = currentAccount.first_name + " " + currentAccount.last_name;
                    let dataTosend = {
                        docType: constants.BANK_DOC_TYPE,
                        transID: currentAccount.id,
                        beneAccNo: currentAccount.account_number,
                        ifsc: currentAccount.IFSC
                    };
                    //CHECK DPLICATE account number
                    let checkDuplicateAccountNumber = 0;
                    let checkDuplicateAccountNumberHistory = 0;
                    let checkDuplicateBankingInformationRecord=await this.checkDuplicateBankingInformationRecord(currentAccount.user_id, currentAccount.account_number);
                    let checkDuplicateBankingInformation=await this.checkDuplicateBankingInformation(currentAccount.user_id, currentAccount.account_number);
                    checkDuplicateAccountNumber = checkDuplicateBankingInformationRecord.length;
                    checkDuplicateAccountNumberHistory=checkDuplicateBankingInformation.length;
                    if( currentAccount.account_number == '0000000000'){
                        console.log("inside if condifiton");
                        checkDuplicateAccountNumber = 0;
                        checkDuplicateAccountNumberHistory = 0;
                    }
                    
                    ///new code end
                    let remarks='';
                    let userBankRecordStatus = 0;
                    if(checkDuplicateAccountNumber == 0 && checkDuplicateAccountNumberHistory == 0 ){
                        let stringObj = JSON.stringify(dataTosend);
                        let resp = await verification.verifyDoc(stringObj, verificationType);
                        logger.info({
                            resp,
                            stringObj,
                            verificationType,
                            dataTosend : dataTosend,
                            methodName: 'userBankAccountverification',
                            fileName: path.basename(__filename)
                        });
                        resp = JSON.parse(resp);
                        resArr.push(resp);
                    
                        let userDetails = (resp.msg);
                        if (resp.status == 1) {
                        
                            if (userDetails.name && (userDetails.name.replace(/\s/g, '').toUpperCase()==userfullName.replace(/\s/g, '').toUpperCase()) && (userDetails.status == 'verified' || userDetails.status =='Verified') ){
                                userBankRecordStatus = 1;
                                remarks = "Bank details auto approved by cron";
                                emailData=    {
                                    userId: currentAccount.user_id,
                                    devName: constants.EMAIL_TEMPLATE_ID.BANK_APPROVE_MAIL,
                                    templateData: {
                                        USERNAME: userfullName,
                                    }
                                }
                            } else if(userDetails.name != userfullName && (userDetails.status == 'verified' || userDetails.status =='Verified') ){
                                userBankRecordStatus = 0;
                                remarks = "Bank details verified but name not match";
                                
                            }
                            else if(userDetails.status != 'verified' || userDetails.status !='Verified'){
                                userBankRecordStatus = 2;
                                remarks = "Bank details auto rejected by cron. Name as name and bank details not match ("+userDetails.name+")";
                                //cancel user redeeem
                                cancelRedeemObj={
                                    userId:currentAccount.user_id,
                                    remarks:remarks,
                                    authorId:-1
                                }
                                let userRedeem=  await utils.get(constants.USER_PENDING_REDEEM_URL,{userId:currentAccount.user_id});
                                if(userRedeem.data.pendingRedeem.length >0){
                                    emailData=    {
                                        userId: currentAccount.user_id,
                                        devName: constants.EMAIL_TEMPLATE_ID.BANK_REJECT_REDEEM_CANCEL,
                                        templateData: {
                                            USERNAME: userfullName,
                                        }
                                    }
                                    utils.post(constants.REDEEM_CANCEL_URL,cancelRedeemObj);
                                } else{
            
                                emailData= {
                                    userId: currentAccount.user_id,
                                    devName: constants.EMAIL_TEMPLATE_ID.BANK_REJECT_MAIL,
                                    templateData: {
                                        USERNAME: userfullName,
                                    }
                                }
                                }
                            }
                            let approvedBank = await this.approveUserBankAccount(userDetails.transID, userBankRecordStatus,remarks);
                            await this.insertUserProfileRemarks(currentAccount.user_id, remarks);
                            //console.log("userBankRecordStatus==============",userBankRecordStatus)
                            if (userBankRecordStatus==1) {
                                // update userbank details
                                let updateBank = await this.updateUserBankAccount(currentAccount);
                            }
                            
                        //  responseObject.code=utils.response(responseCode.SUCCESS, {})
                        
                        }else{
                            userBankRecordStatus = 2;
                            remarks = "Bank details auto rejected by cron.Invalid Account ";
                            //cancel user redeeem
                        
                        let userRedeem= await  utils.get(constants.USER_PENDING_REDEEM_URL,{userId:currentAccount.user_id});
                        if(userRedeem.data.pendingRedeem.length >0){
                            emailData=    {
                                userId: currentAccount.user_id,
                                devName: constants.EMAIL_TEMPLATE_ID.BANK_REJECT_REDEEM_CANCEL,
                                templateData: {
                                    USERNAME: userfullName,
                                }
                            }
                            cancelRedeemObj={
                                userId:currentAccount.user_id,
                                remarks:remarks,
                                authorId:-1
                            }
                            utils.post(constants.REDEEM_CANCEL_URL,cancelRedeemObj);
                        }else{
        
                            emailData= {
                                userId: currentAccount.user_id,
                                devName: constants.EMAIL_TEMPLATE_ID.BANK_REJECT_MAIL,
                                templateData: {
                                    USERNAME: userfullName,
                                }
                            }
                        }
                        // responseObject.code=utils.response(responseCode.SOMETHING_WENT_WRONG, resp)
                        }
                        
                    }else{
                    userBankRecordStatus = 0;
                    remarks = "Duplicate Bank details ";
                  
                  }
                  let approvedBank = await this.approveUserBankAccount(currentAccount.id, userBankRecordStatus,remarks);
                     await this.insertUserProfileRemarks(currentAccount.user_id, remarks);
                     utils.post(constants.SEND_EMAIL, emailData)
                }
                //for loop end
                
            }
            response.data.list = resArr
            return response;
        } catch (error) {
            throw error;
        }
    }

    async userPanVerification(request) {
        console.log("userPanVerification  cron");
        let responseObject = utils.responseFormat()
        try {
            let verificationType='PAN';
            let resArr=[];
            let emailData = {};
            let unapprovedPAN = await this.getUnapprovedPANInformation();
            let cancelRedeemObj={};

            if(unapprovedPAN && unapprovedPAN != null)
            {   
               for(let i=0;i<unapprovedPAN.length;i++) { 
                    let currentDetails =  unapprovedPAN[i]               
                    let dataTosend = {
                        docType:constants.PAN_DOC_TYPE,
                        transID:currentDetails.user_id
                    };
                    dataTosend.docNumber=currentDetails.PAN;
                    
                    let stringObj=JSON.stringify(dataTosend);
                    let resp = await verification.verifyDoc(stringObj,verificationType);
                    logger.info({
                        resp,
                        stringObj,
                        verificationType,
                        dataTosend : dataTosend,
                        methodName: 'userPanVerification',
                        fileName: path.basename(__filename)
                    });
                    resp=JSON.parse(resp);
                    resArr.push(resp);
                    let userfullName=currentDetails.first_name+" "+currentDetails.last_name;
                    let remark='';
                    if(resp.status ==  1){
                        let userDetails=(resp.msg);
                        let namePrefixArr=constants.NAME_PREFIX_ARRAY;
                        let name=userDetails.Name;
                        let str = name.split(" ", 2);
                        let prefixFlag=0;
                        let namePrefix='';
                        namePrefixArr.forEach(function(prefix) {
                            if(str[0]==prefix){
                                prefixFlag=1;
                                namePrefix=prefix;
                           return true;
                            }
                            
                        })
                       let respName=name.replace(/\s+/g,' ').trim(); 
                        
                        userfullName=userfullName.toUpperCase();
                        if(prefixFlag)
                        {
                            userfullName=namePrefix+" "+userfullName;
                           
                        }
                       
                        if(respName==userfullName && currentDetails.PAN==userDetails.PanNumber && userDetails.STATUS=='Active')
                        {
                            // update pan status to 0
                            remark="Pan auto-approve by cron";
                            emailData=    {
                                userId: currentDetails.user_id,
                                devName: constants.EMAIL_TEMPLATE_ID.PAN_APPROVE_MAIL,
                                templateData: {
                                    USERNAME: userfullName,
                                    PANCARDNUMBER:currentDetails.PAN
                                }
                            }
                            let approveStatus=0;
                            let approvedPAN = await this.approveUserPan(currentDetails.user_id,approveStatus);
                            }else if(respName!=userfullName && currentDetails.PAN==userDetails.PanNumber && userDetails.STATUS=='Active'){
                                remark="Pan reject  by cron as name not match ("+respName+")";
                            }else if(respName==userfullName && currentDetails.PAN!=userDetails.PanNumber && userDetails.STATUS!='Active')
                            {
                                remark="Pan reject  by cron as PAN status is inactive";
                                await this.rejectUserPan(currentDetails.user_id);
                                let userRedeem= await  utils.get(constants.USER_PENDING_REDEEM_URL,{userId:currentDetails.user_id});
                                if(userRedeem.data.pendingRedeem.length >0){
                                    emailData=    {
                                    userId: currentDetails.user_id,
                                    devName: constants.EMAIL_TEMPLATE_ID.PAN_REJECT_REDEEM_CANCEL,
                                    templateData: {
                                        USERNAME: userfullName,
                                        PANCARDNUMBER:currentDetails.PAN
                                    }
                                }
                                cancelRedeemObj={
                                    userId:currentDetails.user_id,
                                    remarks:remark,
                                    authorId:-1
                                }
                                utils.post(constants.REDEEM_CANCEL_URL,cancelRedeemObj);
                                } else{
                                    console.log("PAN REJECT MAIL");
                                    emailData= {
                                        userId: userAccount[i].user_id,
                                        devName: constants.EMAIL_TEMPLATE_ID.PAN_REJECT_MAIL,
                                        templateData: {
                                            USERNAME: userfullName,
                                        }
                                    }
                                }
                         //   utils.post(constants.REDEEM_CANCEL_URL,{userId:currentDetails.user_id});
                        }
                        await this.insertUserProfileRemarks(currentDetails.user_id, remark);
                        responseObject.code=utils.response(responseCode.SUCCESS, {}) 
                    } else{
                        remark="Pan reject  by cron as invalid PAN";
                        await this.insertUserProfileRemarks(currentDetails.user_id, remark);
                        // emailData=    {
                        //     userId: currentDetails.user_id,
                        //     devName: constants.EMAIL_TEMPLATE_ID.PAN_REJECT_REDEEM_CANCEL,
                        //     templateData: {
                        //         USERNAME: userfullName,
                        //         PANCARDNUMBER:currentDetails.PAN
                        //     }
                        // }
                        await this.rejectUserPan(currentDetails.user_id);
                        let userRedeem= await  utils.get(constants.USER_PENDING_REDEEM_URL,{userId:currentDetails.user_id});
                        if(userRedeem.data.pendingRedeem.length >0){
                            emailData=    {
                                userId: currentDetails.user_id,
                                devName: constants.EMAIL_TEMPLATE_ID.PAN_REJECT_REDEEM_CANCEL,
                                templateData: {
                                    USERNAME: userfullName,
                                    PANCARDNUMBER:currentDetails.PAN
                                }
                            }
                            cancelRedeemObj={
                                userId:currentDetails.user_id,
                                remarks:remark,
                                authorId:-1
                            }
                            utils.post(constants.REDEEM_CANCEL_URL,cancelRedeemObj);
                        }else{
                            console.log("PAN REJECT MAIL");
                            emailData= {
                                userId: currentDetails.user_id,
                                devName: constants.EMAIL_TEMPLATE_ID.PAN_REJECT_MAIL,
                                templateData: {
                                    USERNAME: userfullName,
                                }
                            }
                        }
                     //   responseObject.code=utils.response(responseCode.SOMETHING_WENT_WRONG, resp)
                    }
                    utils.post(constants.SEND_EMAIL, emailData)
                }
              
            }

            return responseObject;
        } catch (error) {
            throw error;
        }
    }

    async getUserBankingInformationRecord(request) {
        try {
            let currentTime=moment().unix();
            let lastOneHrtime =moment().subtract(constants.BANK_CRON_TIME, 'hours').unix();
            let usersBankingInformation=await rawQuery.getUserBankingInformationRecord(lastOneHrtime,currentTime);
            return usersBankingInformation;
        } catch (error) {
            throw error;
        }
    }


    async getUnapprovedPANInformation(request) {
        try {
            let currentTime=moment().unix();
            let lastOneHrtime =moment().subtract(constants.PAN_CRON_TIME, 'hours').unix();
            let usersPANInformation=await rawQuery.getUnapprovedPANInformation(lastOneHrtime,currentTime);
            return usersPANInformation;
        } catch (error) {
            throw error;
        }
    }


    async approveUserPan(userId,status) {
        try {
         
            let usersPANInformation=await rawQuery.approveUserPanCard(userId,status);
            return usersPANInformation;
        } catch (error) {
            throw error;
        }
    }
    async rejectUserPan(userId) {
        try {
         
            let usersPANInformation=await rawQuery.rejectUserPanCard(userId);
            return usersPANInformation;
        } catch (error) {
            throw error;
        }
    }
    async approveUserBankAccount(recordId,userBankRecordStatus,remarks) {
        try {
         
            let userBankInformation=await rawQuery.approveUserBankAccount(recordId,userBankRecordStatus,remarks);
            return userBankInformation;
        } catch (error) {
            throw error;
        }
    }
    async updateUserBankAccount(userBankingDetails) {
        try {
         
            let resp=await rawQuery.updateUserBankAccount(userBankingDetails);
            return resp;
        } catch (error) {
            throw error;
        }
    }
    async insertUserProfileRemarks(userId,remarks, reason ="", author='') {
        try {
         
            let resp=await rawQuery.insertUserProfileRemarks(userId,remarks,reason, author);
            return resp;
        } catch (error) {
            throw error;
        }
    }
    async getUserProfileRemarks(requestObject) {
        try {
            const {userId} = requestObject;

         
            let resp=await rawQuery.getUserProfileRemarks(userId);
            return resp;
        } catch (error) {
            throw error;
        }
    }

    async checkDuplicateBankingInformationRecord(userId,accNumber) {
        try {
          
            let usersBankingInformation=await rawQuery.checkDuplicateBankingInformationRecord(userId,accNumber);
            return usersBankingInformation;
        } catch (error) {
            throw error;
        }
    }

    async checkDuplicateBankingInformation(userId,accNumber) {
        try {
           
            let usersBankingInformation=await rawQuery.checkDuplicateBankingInformation(userId,accNumber);
            return usersBankingInformation;
        } catch (error) {
            throw error;
        }
    }
}
module.exports = new userBankingDetails();