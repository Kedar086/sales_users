"use strict";

const logger = require("../../utils/logger").logger;
const { path } = require("path");
const responseCode = require('../../utils/response-code');
const Util = require("../../utils/utils");
const responseMessage = require('../../utils/response-message');


const {
    officeUserGamePlayDao,
    userDao
} = require('../dao-manager');


module.exports= class InternalUserServices{
    
    static async addUser(requestObj){
        let responseObject = Util.responseFormat();
        let {userId, pokerCash, pokerFreeroll} = requestObj;
        try {
            let query = {
                userId: parseInt(userId),
            };
            let userDetails= await userDao.findOne(query);

            if(!userDetails){
                responseObject = Util.response(responseCode.USER_NOT_FOUND,{},responseMessage[responseCode.USER_NOT_FOUND]);
                return responseObject;
            }

            let cash = pokerCash === 'poker_cash' ? '1' : '0';
            let freeRoll = pokerFreeroll === 'poker_freeroll' ? '1':'0';
            let userName=userDetails.userName;
            query={
                userName,
            }

            let checkInternalUser= await officeUserGamePlayDao.findOne(query);
            if(!checkInternalUser){
                let game_user_info = {
                    userName,
                    pokerCash: cash,
                    pokerFreeroll: freeRoll
                }
                await officeUserGamePlayDao.insert(game_user_info)
                responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.USER_ADDED]);
                return responseObject;
            }

            let game_user_info = {
                pokerCash: cash,
                pokerFreeroll: freeRoll
            }

            await officeUserGamePlayDao.update(query,game_user_info);
            responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.USER_UPDATE]);
        } catch (error) {
            logger.error({
                err : error,
                methodName: "addUser",
                fileName : path.basename(__filename)
            })
        }
        return responseObject;
    }
    static async deleteUser(requestObj){
        let responseObject= Util.responseFormat();
        try {
            let query = {
                userName: requestObj.userName,
            };
            let deleteUserdetails= await officeUserGamePlayDao.delete(query);
            if(deleteUserdetails){
                responseObject = Util.response(responseCode.SUCCESS,{},responseMessage[responseCode.USER_DELETED]);
            }
            else{
                responseObject = Util.response(responseCode.No_Record_Found,{},responseMessage[responseCode.No_Record_Found])
            }
            
        } catch (error) {
            logger.error({
                err: error,
                methodName: "deleteUser",
                fileName: path.basename(__filename)
            })
        }
        return responseObject;
    }
    
    static async getList(requestObj){
        let responseObject= Util.responseFormat();
        try {
            const list= await officeUserGamePlayDao.find({attributes: [
                'userName','pokerCash','pokerFreeroll'
            ]});
            if(!list){
                responseObject = Util.response(responseCode.No_Record_Found,{},responseMessage[responseCode.No_Record_Found]);
            }
            responseObject.code = responseCode.SUCCESS;
            responseObject.data.list=list;
            
        } catch (error) {
            logger.error({
                err: error,
                methodName: "getList",
                fileName: path.basename(__filename)
            })
        }
        return responseObject;
    }
    
}

