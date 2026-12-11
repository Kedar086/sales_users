'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getTicketInfo = async (req, res) => {
    let responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    try {
        const ticketDetail = await services.ticketInfoServices(req.query);
        responseObject = Util.response(ticketDetail.code, ticketDetail.data);
    } catch (error) {

        logger.error({
            err: error,
            methodName: 'getTicketInfo',
            fileName: path.basename(__filename)
        });
    }
    res.json(responseObject);
};


module.exports = getTicketInfo;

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