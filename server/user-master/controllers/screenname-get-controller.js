'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const { getScreenNameData } = require('../../user-account/services/screenname-get-service');

const getScreenName = async (req, res) => {
    try {
        let userId = req.body.userId;

        let params = {
            adminId: userId,
            userId: userId,
            isUserRequest: true
        };
        console.log(params);
        let result = await getScreenNameData(params);
        // result.data=[result.data];
        // console.log(typeof result.data);
        res.json(Util.response(result.code, typeof result.data == "string" ? [result.data] : [], result.message))
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getScreenName',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error, error.message));
    }
};


module.exports = getScreenName;