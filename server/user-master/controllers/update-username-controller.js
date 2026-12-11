'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const updateUserName = async (req, res) => {
    let responseObject = {};
    try {        
        let requestObject = req.body;
        if (requestObject && requestObject.isUserExists) {
            responseObject =  Util.response(responseCode.DUPLICATE_USER_NAME);
        } else {
            let response = await services.userServices.updateUserName(req.body);
            responseObject = Util.response(response.code,response.data);
        }
   
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'updateUserName',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = updateUserName;
