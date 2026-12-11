'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const checkMobileNumberExists = async (req, res) => {
    let requestObject = req.query;
    let responseObject = Util.response(responseCode.SUCCESS);
    try {
        if (requestObject && requestObject.isUserExists) {
            responseObject = Util.response(responseCode.DUPLICATE_EMAIL)
        } else {
            let response = await services.checkMobileExistsServices(requestObject);
            if (response && response.data.status === true) {
                responseObject = Util.response(responseCode.DUPLICATE_MOBILE_NUMBER);
            }
        }

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};


module.exports = checkMobileNumberExists;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    mobile: '5022994749'
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        checkMobileNumberExists(req, res);
    })()
}