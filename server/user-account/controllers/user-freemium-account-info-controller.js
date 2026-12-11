'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const userFreemiumAccountInfo = async (req, res) => {
    let responseObject = {};
    let requestObject = req.query;
    try {

        const userAccount = await services.userFreemiumService(requestObject);
        responseObject = Util.response(userAccount.code, userAccount.data);
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'userFreemiumAccountInfo',
            fileName: path.basename(__filename)
        });
    }
    return res.json(responseObject);
};


module.exports = userFreemiumAccountInfo;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    userId: 14,
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        userAccountInfo(req, res);
    })()
}