'use strict';
const { userGeneralInfoServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');

const setUserGeneralInfo = async (req, res) => {
    let responseObject;
    try {
        let response = await userGeneralInfoServices.set(req.body.userId, req.body);
        responseObject = Util.response(response.code, response.data)

    } catch (error) {
        logger.error({
            err: error,
            methodName: 'setUserGeneralInfo',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
    }
    res.json(responseObject);
}


module.exports = setUserGeneralInfo;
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
        setUserGeneralInfo(req, res);
    })()
}