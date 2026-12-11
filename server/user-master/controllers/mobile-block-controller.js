'use strict';

const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');
const service=require('../services');

const  mobileBlock= async (req, res) => {
    try {
       
        let response = await service.mobileBlockService(req.query);
        response = Util.response(response.code,response.data);
        res.json(response)

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'mobileBlock',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = mobileBlock;