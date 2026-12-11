'use strict';
const {
    userBlockDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const communication = require('../../utils/communication');
const constants = require('../../utils/constants');
const utils = require('../../utils/utils');


const raiseDispute = async (requestObject) => {
    let responseObject = utils.responseFormat();
    try {
        let userId ='';
        let checksum = requestObject.checksum || '' ; 
        userId = requestObject.userId || '';      
        
        if(userId == '') {
            responseObject.code = responseCode.INVALID_REQUEST_PARAMS;            
            return responseObject;
        }
       
        if(checksum != ''){           
            let decodedString = utils.getDecodedString(checksum);
            let result = decodedString.split("|");
            userId = result[0];
            let ttl = result[1];
            if(utils.getCurrentLinuxTime() > ttl) {            
                responseObject.code = responseCode.TTL_EXPIRED;               
                return responseObject;
            }
        }  
        
        

        let query ={
            userId : parseInt(userId)
        }

        let params = {
            query: query,
            attributes: ['id', 'dispute_raised', 'status'],
            limit: 1,
            offset: 0,
            order: [
                ['id', 'DESC']
            ]
        };
        let userBlock = await userBlockDao.find(params); 
        let userBlockObject =  userBlock[0];     
        
        if(!(userBlockObject.dispute_raised > 0)){
             //update dispute_raised to 1 for user            
             let query = {
                id : parseInt(userBlockObject.id)
            }

            let result =  await userBlockDao.update(query, {disputeRaised : 1, disputeTime : utils.getCurrentLinuxTime(), linuxModifiedOn : utils.getCurrentLinuxTime()});
           
            if(result){   

                let communicationObject = {
                    userId : userId,
                    emailTemplate : constants.DISPUTE_RAISE_EMAIL_TEMPLATE_NAME,
                    smsTemplate : constants.DISPUTE_RAISE_SMS_TEMPLATE_NAME,
                    templateData : {'DISPUTEID' :userBlockObject.id}                    
                }
                
                communication.processDisputeComm(communicationObject);
                responseObject.code = responseCode.SUCCESS;
                responseObject.data = userBlockObject.id;
            }
            else{
                responseObject.code = responseCode.SOME_INTERNAL_ERROR;               
                return responseObject;
            }
        } 
        else if(userBlock[0].status > 0){                        
            responseObject.code = responseCode.DISPUTE_ALREADY_RAISED;
            responseObject.data = userBlockObject.id;               
        } 
        else{
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        }
       
    } catch (error) {        
        throw error;
    }

    return responseObject;

};


module.exports = {raiseDispute};

