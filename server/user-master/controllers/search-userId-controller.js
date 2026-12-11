'use strict';
const searchUserIdService = require('../services/search-userId-service');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const searchUserId = async (req, res) => {
    try {
        let response = await searchUserIdService.getUserId(req);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'searchUserId',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = searchUserId;