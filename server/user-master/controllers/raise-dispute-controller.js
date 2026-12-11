'use strict';
const { raiseDisputeServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const raiseDispute = async (req, res) => {
   
    let responseObject = {};
    let response = {};
    try {
        response = await raiseDisputeServices.raiseDispute(req.query);
        responseObject = Util.response(response.code, response.data);
    } catch (error) {
        logger.error({
            error: error.stack,
            methodName: 'raiseDispute',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);

}
module.exports = raiseDispute;