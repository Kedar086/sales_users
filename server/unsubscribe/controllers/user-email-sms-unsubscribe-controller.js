const emailSMSUnscribeService = require('../services/email-sms-unsubscribe-service');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const emailSMSUnsubscribe = async (req, res) => {
    let responseObj = {};

    try {
        const result = await emailSMSUnscribeService.updateEmailSMSUnscribePreference(req.body);
        responseObj = Util.response(result.code, result.data);
    } catch (e) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    }

    res.json(responseObj);
}

module.exports = emailSMSUnsubscribe;