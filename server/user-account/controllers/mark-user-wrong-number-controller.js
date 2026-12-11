"use strict";
const services = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode = require('../../utils/response-code');
const responseMessage = require("../../utils/response-message");

//================================== Mark User Wrong In Bulk =================================
// it will the user wrong in bulk
//============================================================================================
const markUserWrongWithBulk = async (req, res) => {
    let responseObject = Util.response();
    try {
        let files = req.files;
        const markuserdata = await services.markUserWrongWithBulkService(files, req.body);
        responseObject = Util.response(
            markuserdata.code,
            markuserdata.data,
            markuserdata.message
        );
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        responseObject.message = responseMessage[responseCode.SOME_INTERNAL_ERROR]
        logger.error({
            err: error,
            methodName: "markUserWrongWithBulk",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};

//=================================== markUserWrongNumberController ==================================

const markUserWrongNumberController = async (req, res) => {
    let responseObject = {};
    try {
        const userId = req.query.userId;
        const numberType = req.query.numberType;
        const adminId = req.query.adminId;
        const adminName = req.query.adminName;
        const markuserdata = await services.markUserbyIdService(userId, numberType, adminId, adminName);
        responseObject = Util.response(
            markuserdata.code,
            markuserdata.data,
            markuserdata.message
        );
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "markUserWrongNumberController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};

module.exports = { markUserWrongWithBulk, markUserWrongNumberController }