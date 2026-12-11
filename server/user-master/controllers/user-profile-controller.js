'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');


const updateUserProfile = async (req, res) => {
    let requestObject = req.body;
    let responseObject = null;

    try {
        let response = await services.updateUserProfileServices(requestObject);
        responseObject = Util.response(response.code, response.data, response.message);


    } catch (error) {
        logger.error({
            error: error,
            methodName: 'updateUserProfile',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);
};


module.exports = updateUserProfile;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    userId: 13,
                    firstName: '    ',
                    callFrom: '12:00'
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        updateUserProfile(req, res);
    })()
}