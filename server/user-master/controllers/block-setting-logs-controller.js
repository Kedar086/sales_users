'use strict';

const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const { deviceIpMasterService } = require('../services');

const blockSettingLogs = async (req, res) => {
    try {
        let response = await deviceIpMasterService.getblockSettingLogs(req);
        response = Util.response(response.code, response.data, response.message);
        res.json(response);
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'blockSettingLogsController',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = blockSettingLogs;