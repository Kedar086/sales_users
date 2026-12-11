'use strict';
const { adminUserService } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const getUserDetail = async (req, res) => {
    try {
        let response = await adminUserService.getUserdetailCrm(req.body);
        res.json(Util.response(response.code, response.data))
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getUserDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const getIdenticalUserName = async (req, res) => {
    try {
        let response = await adminUserService.getAllIdenticalUserNames(req.query);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        console.log('errr',error);
        logger.error({
            err: error,
            methodName: 'getUserDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const getUserProfileDetail = async (req, res) => {
    try {
        let response = await adminUserService.getUserdetailCrm(req.query);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getUserProfileDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

module.exports ={
    getUserDetail,
    getIdenticalUserName,
    getUserProfileDetail
}