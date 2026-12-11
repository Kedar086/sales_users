'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const sendEmailverification = async (req, res) => {
    let responseObject = {};
    try {
        let response = await services.sendEmailVerificationCodeServices(req.body);
        responseObject = Util.response(response.code,response.data,response.message);
    } catch (error) {
        logger.error({
            error: error,
            methodName: 'sendEmailverification',
            fileName: path.basename(__filename)
        });
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);

}
module.exports = sendEmailverification;

if (require.main === module) {
    let req = {
            body: {
                userId: '14'
            },
        },
        res = {
            json: function (d) {
                console.log(d)
            }
        };
    sendEmailverification(req, res)
}