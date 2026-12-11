'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const userReleaseUnitInfo = async (req, res) => {
    let responseObject = {};
    let requestObject = req.query;
    try {
        const userReleaseUnitAmount = await services.userReleaseUnitService(requestObject);
        responseObject = Util.response(userReleaseUnitAmount.code, userReleaseUnitAmount.data);
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'userReleaseUnitInfo',
            fileName: path.basename(__filename)
        });
    }
    return res.json(responseObject);
};


module.exports = userReleaseUnitInfo;