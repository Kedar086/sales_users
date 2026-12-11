'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const checkUserExists = async (req, res) => {
    let responseObject = Util.response(responseCode.SUCCESS);
    try {
        let response = await services.checkUserExistsService(req.query);
        if (response) {
            responseObject = Util.response(responseCode.SUCCESS,response);
        }
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};


module.exports = checkUserExists;