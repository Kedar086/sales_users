const logger = require('../../utils/logger').logger;
const util = require('../../utils/utils');
const path = require('path');
const dptRegistrationServices = require('../services/nri-registration-services');
const responseCode = require('../../utils/response-code');

const dptSendEmailOtp = async (req,res) =>{
    let responseObject = util.responseFormat();
    try {
        let response = await dptRegistrationServices.dptSendEmailOtp(req.body);
        responseObject = util.response(response.code, response.data, response.message);
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'newSendEmailOtp',
            fileName: path.basename(__filename)
        })
        responseObject = util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);
}

module.exports = dptSendEmailOtp;