'use strict';
const {
    forgotPasswordServices
} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const detectUser = async (req, res) => {
    try {
        let reqParams = req.body;
        let responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        if (reqParams && reqParams.isCashUser) {
            responseObject = Util.response(responseCode.CASH_USER_RESET)
            res.json(responseObject)
            return
        } else {
            let response = await forgotPasswordServices.detectUser(req.body);
            response = Util.response(response.code, response.data, response.message)
            if(response.code ===1012){
                response.message = "username doesn't exist "
            }
            res.json(response);
        }
    } catch (error) {        
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'detectUser',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
}


module.exports = detectUser;
/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    //  userId: '123',
                    user: '5022994749',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        forgetPasswordFirstStep(req, res);
    })()
}