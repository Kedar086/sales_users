'use strict';
const {userServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const userInfo = async (req, res) => {
    try {
        let response = await userServices.getUsersInfo(req.query);
        response = Util.response(response.code,response.data);
        res.json(response)

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'userInfo',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = userInfo;