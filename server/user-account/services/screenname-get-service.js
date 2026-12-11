// getScreenNameData

"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const MessagePublisher = require("../../utils/message_publisher");
const config = require('../../../bin/config');

const getScreenNameData = async ({
    userId
}) => {
    let response = Util.responseFormat();
    try {
        let screenName = await rawQueriesDao.getScreenName(userId);
        // console.log("screenName")
        // console.log(screenName);
        response.code = responseCode.SUCCESS;
        response.data =screenName;
        return response;
       
    } catch (error) {
        logger.error({
            err: error,
            methodName: "getScreenNameData",
            fileName: path.basename(__filename),
        });
        response.code = 400;
        response.message = error.message;
    }
    return response;
};



module.exports = {
    getScreenNameData,
};
