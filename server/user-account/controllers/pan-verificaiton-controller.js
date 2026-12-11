'use strict';
const {userBankingDetails,verification} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const constant =require('../../utils/constants');
const path = require('path');
const respMsg=require('../../utils/response-message');
const userPanVerification = async (req, res) => {
    let responseObject = {};
    let requestObject = req.query;
    try {
        let resp = await userBankingDetails.userPanVerification(requestObject)
        return res.json(Util.response(resp.code, resp.data, resp.message));
        
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'userPanVerification',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));

    }
};


module.exports = userPanVerification;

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
        userPanVerification(req, res);
    })()
}