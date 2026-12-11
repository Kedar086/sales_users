'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const userLogout = async (req, res) => {
    let responseObject = Util.response(responseCode.TOKEN_ALREADY_EXPIRED);

    try {
        let token = null;
        if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
            res.clearCookie('token');
        }

        if (!token)
            token = req.headers['token'];

        if (token) {
            req.body.token = token;
            let response= await services.logoutServices(req.body);
            responseObject = Util.response(response.code, response.data)
        } else {
            logger.info({
                status:'Token Already expired',
                methodName: 'userLogin',
                fileName: path.basename(__filename)
            });
            res.json(Util.response(responseCode.SUCCESS))
            return;
        }

    } catch (error) {
        logger.error({
            error,
            methodName: 'userLogin',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SUCCESS);
    }

    res.json(responseObject);

};


module.exports = userLogout;


/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    userName: 'mohit',
                    password: '12345678',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        userLogin(req, res);
    })()
}