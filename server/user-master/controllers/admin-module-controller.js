'use strict';
const { moduleServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const adminModule = async (req, res) => {
    try {
        let response = await moduleServices.getUserModule(req.query);
        res.json(Util.response(response.code, response.data))

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'adminModule',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = adminModule;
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
        adminModule(req, res);
    })()
}