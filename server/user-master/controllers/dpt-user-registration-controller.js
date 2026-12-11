'use strict';
const { registrationServices } = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path  = require('path');
const constant = require('../../utils/constants');

const registerDPTUser = async (req, res) => {
    try {
        let reqParams = req.body;
        if (!('ipAddress' in reqParams)) {
            reqParams.ipAddress = Util.getIp(req);
        }

        reqParams.userName = reqParams.email;
        reqParams.appName  = 'dptUser';
        reqParams.source   = constant.NRI_SOURCE_NAME;

        let responseObj = await registrationServices.register(reqParams);
        res.json(Util.response(responseObj.code, responseObj.data, responseObj.message))

    } catch (error) {        
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'registerUser',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR,error, error.message));
    }
};

module.exports = registerDPTUser;

if (require.main === module) {
     (function () {
         var req = {
         },
             res = {
                 json: function (result) {
                     console.log(JSON.stringify(result, null, 2));
                 }
             };
         registerUser(req, res);
     })()
 }