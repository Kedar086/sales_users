'use strict';
const {adminDetailService,userRestrictionCheckServices} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getAdminList = async (req, res) => {
    try {
        let response = await adminDetailService.getAdminList(req.query);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getAdmin',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const updateAdminStatus = async (req, res) => {
    try {
        let response = await adminDetailService.updateAdminStatus(req.body);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getAdmin',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}

const getAllAdminList = async(req,res)=>{
    try {
        let response = await adminDetailService.getAdminUserName();
        res.json(Util.response(response.code, response.data));
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getAllAdminList',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}




module.exports = {
    getAdminList,
    updateAdminStatus,
    getAllAdminList
  
}
/**********************/
if (require.main === module) {
    (function () {
        var req = {},
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        getAdmin(req, res);
    })()
}