'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const UserSourceServices = require('../services/user-source-service');

const updateSoucenameController = async (req, res) => {
    let responseObject = {};
    try {        
        let requestObject = req.body;
         let response = await UserSourceServices.updateUserSourceName(requestObject);
          responseObject = Util.response(response.code,response.data, response.message);
        
   
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'updateSoucenameController',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = updateSoucenameController;
