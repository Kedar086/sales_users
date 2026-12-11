'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const toggleUserPurchaseRedeemMode = async (req, res) => {
    let responseObject = {};    
    try {
        const response = await services.toggleUserPurchaseRedeemMode(req.body);
        responseObject = Util.response(responseCode.SUCCESS, {});
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'toggleUserPurchaseRedeemMode',
            fileName: path.basename(__filename)
        });
    }
    return res.json(responseObject);
};


module.exports = toggleUserPurchaseRedeemMode;