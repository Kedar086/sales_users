'use strict';
const {getUserProfileServices} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getUserIdData = async (req, res) => {
    let requestObject = req.body;
    let responseObject = {};
    try {
        let response = await getUserProfileServices.getUserIdData(requestObject);
        responseObject = Util.response(response.code,response.data);
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'getUserIdData',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};

module.exports = getUserIdData;
