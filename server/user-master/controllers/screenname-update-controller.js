'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const { screenNameChange } = require('../../user-account/services/screen-name-change-service');

const screenNameUpdate = async (req, res) => {
    try {
        let userId = req.body.userId;
        let screenName = req.body.screenName;
        // let username = req.body.userName;
        let params = {
            newScreenName: screenName,
            reason: "User Request",
            adminId: userId,
            // adminName: username,
            userId: userId,
            isUserRequest: true
        };
        console.log(params);
        let result = await screenNameChange(params);
        res.json(Util.response(result.code, Object.keys(result.data).length ? result.data : [], result.message))

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'screenNameUpdate',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error, error.message));
    }
};


module.exports = screenNameUpdate;