'use strict';
const { AdminCrmUserDetail } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const getCrmUserDetail = async (req, res) => {
    try {
        let response = await AdminCrmUserDetail.getcmrUserDetails(req.query);
        res.json(Util.response(response.code, response.data,response.message))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getCrmUserDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const getCrmCronDetail = async (req, res) => {
    try {
        let response = await AdminCrmUserDetail.getCrmCronDetail(req.query);
        res.json(Util.response(response.code, response.data,response.message))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getCrmCronDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const postCrmCronDetail = async (req, res) => {
    try {
        let response = await AdminCrmUserDetail.getCrmCronDetail(req.body);
        res.json(Util.response(response.code, response.data,response.message))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getCrmCronDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const getCrmMobileDetail = async (req, res) => {
    try {
        let response = await AdminCrmUserDetail.getCrmMobileDetail(req.query);
        res.json(Util.response(response.code, response.data,response.message))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getCrmMobileDetail',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports ={
    getCrmUserDetail,
    getCrmCronDetail,
    getCrmMobileDetail,
    postCrmCronDetail
}