'use strict';
const { thirdPartyServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const thirdParty = async (req, res) => {
    let responseObject= Util.responseFormat();
    try {
        let response = await thirdPartyServices.checkNetworkUser(req.query);
        responseObject = Util.response(response.code, response.data)

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'thirdParty',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }

    res.json(responseObject);

}


module.exports = thirdParty;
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
        webLogin(req, res);
    })()
}