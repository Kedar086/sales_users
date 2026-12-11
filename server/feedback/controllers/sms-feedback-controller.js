const  smsFeedBackService  = require('../services/sms-feedback-service')
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const sendFeedbackSms = async (req, res) => {
    let responseObj = {};

    try {
        const result = await smsFeedBackService.sendFeedbackLink(req.body);
        responseObj = Util.response(result.code, result.data);
    } catch (e) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    }

    res.json(responseObj);
}

module.exports = sendFeedbackSms;