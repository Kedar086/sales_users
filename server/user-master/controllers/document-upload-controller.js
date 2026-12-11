'use strict';

const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const services = require('../services');

const uploadUserDocument = async (req , res) => {
    let requestObject = req.body;
    let responseObject={}
    try {
        let response= await services.documentUploadServices(requestObject);
        responseObject = Util.response(response.code,response.data,response.message)
        res.json(responseObject);
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'uploadUserDocument',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
};

module.exports=uploadUserDocument;