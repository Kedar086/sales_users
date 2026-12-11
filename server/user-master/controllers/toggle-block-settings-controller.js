'use strict';

const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const { deviceIpMasterService } = require('../services');

const toggleBlockSettings = async (req, res) => {
    let response = {};
    try {
        response = await deviceIpMasterService.toggleBlockSettings(req.body);
        response = Util.response(response.code, response.data, response.message);
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'toggleBlockSettingsController',
            fileName: path.basename(__filename)
        });
        response = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    deviceIpMasterService.logToggleBlockSettings(req, response);
    res.json(response);
}


module.exports = toggleBlockSettings;