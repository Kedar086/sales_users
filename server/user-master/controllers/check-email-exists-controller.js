'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const checkEmailExists = async (req, res) => {
    let responseObject = Util.response(responseCode.SUCCESS);
    try {
        let reqParams = req.query;
        if (reqParams && reqParams.isUserExists) {
            responseObject = Util.response(responseCode.DUPLICATE_EMAIL)
        } else {
            let response = await services.checkEmailExistsServices(req.query);
            if (response && response.data.status === true) {
                responseObject = Util.response(responseCode.DUPLICATE_EMAIL);
            }
        }
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};


module.exports = checkEmailExists;

/******************checkMobileNumberExists*******/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    email: 'mohit@test.com',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        checkEmailExists(req, res);
    })()
}