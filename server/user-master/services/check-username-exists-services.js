'use strict';

const {
    userDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');


const checkUserNameExists = async (requestObject) => {
    let responseObject = {
        data: {
            status: false
        }
    };
    try {
        const isExists = await userDao.findOne({userName:requestObject.userName}, ['userId']);
        responseObject.code = responseCode.SUCCESS;
        if (isExists) {
            responseObject.data.status = true;
        }

    } catch (error) {
        throw error;
    }

    return responseObject

};


module.exports = checkUserNameExists;

