'use strict';

const {
    userDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');


const checkEmailExists = async (requestObject) => {

    let responseObject = {
        data: {
            status: false
        }
    };
    try {
        const isExists = await userDao.findOne({email:requestObject.email}, ['userId']);
        responseObject.code = responseCode.SUCCESS;
        if (isExists) {
            responseObject.data.status = true;
        }

    } catch (error) {
        throw error;
    }

    return responseObject

};


module.exports = checkEmailExists;

