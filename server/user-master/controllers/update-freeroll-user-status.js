'use strict';
const { loginServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const updateFreeRolluserStatus = async (req, res) => {
    try {
        let response = await loginServices.updateFreeRolluserStatus(req.body);
        console.log("response::::::::",response);
        
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'updateFreeRolluserStatus',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = updateFreeRolluserStatus;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
        },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        adminLogin(req, res);
    })()
}