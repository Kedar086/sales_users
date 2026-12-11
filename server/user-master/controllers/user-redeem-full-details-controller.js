'use strict';
const { userServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const userFullDetails = async (req, res) => {
    let responseObject;
    try {
        let response = await userServices.getUserRedeemFullDetails(req.query);
        responseObject = Util.response(response.code, response.data)

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'userFullDetails',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
}


module.exports = userFullDetails;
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
        userFullDetails(req, res);
    })()
}