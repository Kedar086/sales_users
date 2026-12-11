'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');
const { userNameChange } = require('../../user-account/services/user-name-change-services');

const usernameUpdate = async (req, res) => {
    try {
        let userId = req.body.userId;
        let username = req.body.userName;
        let params = {
            newUserName: username,
            reason: "User Request",
            adminId: userId,
            adminName: username,
            userId: userId,
            isUserRequest: true,
            // network_id : req.tokenData.nid
        };
        let result = await userNameChange(params);
        res.json(Util.response(result.code, Object.keys(result.data).length ? result.data : [], result.message))

    } catch (error) {        
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'usernameUpdate',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR,error, error.message));
    }
};


module.exports = usernameUpdate;