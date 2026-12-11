'use strict';
const { userChipServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const realToVipController = async (req, res) => {
    try {
        let response = await userChipServices.realToVip(req.body);
        res.json(Util.response(response.code, response.data, response.message));

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'realToVipController ',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = realToVipController;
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
        realToVipControll(req, res);
    })()
}