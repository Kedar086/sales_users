'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const checkUserExists = async (req, res) => {  
    let responseObject = Util.response(responseCode.SUCCESS);
    try {
        let requestObject = req.query;
        if (requestObject && requestObject.isUserExists) {
            responseObject =  Util.response(responseCode.DUPLICATE_USER_NAME);
        } else {
            let response = await services.checkUserNameExistsServices(requestObject);
            if(response && response.data.status === true) {
                responseObject =  Util.response(responseCode.DUPLICATE_USER_NAME);
            }
        }
       

    } catch (error) {
        responseObject =  Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);

};


module.exports = checkUserExists;

/******************checkMobileNumberExists*******/

/**********************/
if (require.main === module) {
    (function () {
        var req = {
            query: {
                userName: 'mohit'
            }
        }, res = {
            json: function (result) {
                console.log(JSON.stringify(result, null, 2));
            }
        };
        checkUserExists(req, res);
    })()
}
