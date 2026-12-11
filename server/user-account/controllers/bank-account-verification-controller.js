'use strict';
const {
    userBankingDetails
} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const userBankAccountverification = async (req, res) => {
    try {
        let requestObject = req.query;
        let resp = await userBankingDetails.userBankAccountverification(requestObject)
        return res.json(Util.response(resp.code, resp.data, resp.message));
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'userBankAccountverification',
            fileName: path.basename(__filename)
        });
        return res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
};


module.exports = userBankAccountverification;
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
        userBankAccountverification(req, res);
    })()
}