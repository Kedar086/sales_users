'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getUserRedeemableBalance = async (req, res) => {
    let responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    try {
        const userDetails = await services.userRedeemableBalanceServices(req.query);
        responseObject = Util.response(userDetails.code, userDetails.data);
    } catch (error) {

        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getUserRedeemableBalance',
            fileName: path.basename(__filename)
        });
    }
    res.json(responseObject);
};


module.exports = getUserRedeemableBalance;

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
        getTicketInfo(req, res);
    })()
}