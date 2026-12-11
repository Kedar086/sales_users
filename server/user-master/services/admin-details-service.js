'use strict';
const {
    userDao
} = require('../dao-manager')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const {Op} =require('sequelize');
 module.exports=class AdminDetails {

    static async updateAdminStatus(requestObj) {
        let response = utils.responseFormat();
        try {

            let query = {
                userId: parseInt(requestObj.userId),
            };

            let checkUserExist = await userDao.findOne(query)
            if (checkUserExist) {
                let adminFlag = {
                    isAdmin: requestObj.adminFlag
                }
                let resp = await userDao.update(query, adminFlag)
                if (resp[0] != 1) {
                    response.code = responseCode.ALREADY_ADMIN;
                }
               
            } else {
                response.code = responseCode.USER_NOT_FOUND;
            }
            return response;
            
        

        } catch (error) {
            throw error;
        }
    }

    static async getAdminList(requestObj) {
        let response = utils.responseFormat();
        try {

            let param = ('userId' in requestObj) ? { query: { isAdmin: 'Y', userId: requestObj.userId } } : { query: { isAdmin: 'Y' } };            
            let resp = await userDao.find(param);
            if(resp.length<0){
                response.code = responseCode.SOME_INTERNAL_ERROR;
            }
            response.data=resp;
            return response;
        } catch (error) {
            throw error;
        }
    }

    static async getAdminUserName(){
        let response = utils.responseFormat(); 
        try {
            let query= {
                isAdmin: "Y",
                status : ["active","inactive"]
            }
            // let query={[Op.and]:[{isAdmin:'Y'},{status:'active'}]};           
            let resp = await userDao.find({query,attributes:['userId','userName']});
            response.data=resp;
            return response;
        } catch (error) {
            throw error;
        }
    }
};