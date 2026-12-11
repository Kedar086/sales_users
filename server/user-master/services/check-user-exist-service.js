'use strict';

const {
    userProfileDao,
    rawQueriesDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const utils = require('../../utils/utils');
const Sequelize = require('sequelize');
const moment = require('moment');
const Op = Sequelize.Op;

const checkUserExistsService = async (requestObject) => {
try{
    const checkParamType = await utils.getUserDataType(requestObject.user);
    let responseObject = {
            status: false,
    };
    if(checkParamType.userDataType == 'USER_NAME' || checkParamType.userDataType == 'EMAIL_ID')
    {
        const isExistsUser = await rawQueriesDao.checkUserIdExists(requestObject);   
        if(isExistsUser.length > 0)
        {
            responseObject.isUserExists = (isExistsUser[0].userId !== '') ? true : false;
            responseObject.status = true;
            responseObject.userId = isExistsUser[0].userId;
          //  responseObject.userName = isExistsUser[0].userName;
            responseObject.isFreeRollUser = (isExistsUser[0].freerollUser) ? true : false;
            responseObject.isCashUser = (isExistsUser[0].freerollUser) ? false : true;

        }
        else
        {
            responseObject.isUserExists = false;
            responseObject.userId = '';
         //   responseObject.userName = '';
            responseObject.isFreeRollUser = false;
            responseObject.isCashUser = false;
        }
        return responseObject;
    }

    if(checkParamType.userDataType == 'MOBILE_NO')
    {
        const isExistsMobile = await rawQueriesDao.checkUserMobileExists(requestObject);
        if(isExistsMobile.length > 0)
        {
            responseObject.isUserExists = (isExistsMobile[0].userId !== '') ? true : false;
            responseObject.status = true;
            responseObject.userId = isExistsMobile[0].userId;
         //   responseObject.userName = isExistsMobile[0].userName;
            responseObject.isFreeRollUser = (isExistsMobile[0].freerollUser) ? true : false;
            responseObject.isCashUser = (isExistsMobile[0].freerollUser) ? false : true;
        }
        else
        {
            responseObject.isUserExists = false;
            responseObject.userId = '';
        //    responseObject.userName = '';
            responseObject.isFreeRollUser = false
            responseObject.isCashUser = false;
        }
        return responseObject;
    }
}catch(error)
{
    throw error;
}
};


module.exports = checkUserExistsService;
