'use strict';

const {
    userProfileDao,
    rawQueriesDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Sequelize = require('sequelize');
const moment = require('moment');
const Op = Sequelize.Op;

const checkMobileNumberExists = async ({mobile,networkId=0 }) => {
    let responseObject = {
        data: {
            status: false
        }
    };
    try {
        let query = {
            [Op.or]: [{
                mobile: mobile
            }, {
                alternateNumber: mobile
            }],
            networkId
        };
        const isExists = await userProfileDao.findOne(query, ['userId']);
        responseObject.code = responseCode.SUCCESS;
        if (isExists) {
            responseObject.data.status = true;
            return responseObject
        }
        let startDate = moment().subtract(30, 'days').unix();
        if (networkId == 0) {
            let result = await rawQueriesDao.usedMobile({mobile, startDate})
            if (result) {
                responseObject.data.status = true;
                return responseObject
            }
        }
    

    } catch (error) {
        throw error;
    }

    return responseObject

};


module.exports = checkMobileNumberExists;
