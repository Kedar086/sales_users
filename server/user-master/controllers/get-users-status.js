'use strict';

const {userServices} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');


const getUsersStatus = async (req, res) => {
    const requestObject = req.body;
    let response = {};
    let responseObject = {};
    try {
        let response = await userServices.getUsersStatus(requestObject);
        responseObject = Util.response(200,response,'success');

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getUsersStatus',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, {});
    }
    res.json(responseObject)
};

module.exports = getUsersStatus;

