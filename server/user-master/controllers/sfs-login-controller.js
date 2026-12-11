'use strict';
const { loginServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const sfsLogin = async (req, res) => {
    try {
        let response = await loginServices.sfsLogin(req.body);
        res.json(Util.response(response.code, response.data, response.message));

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'sfsLogin',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = sfsLogin;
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
        sfsLogin(req, res);
    })()
}