const { emailPreferenceService } = require('../services');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const addEmailPreference = async (req, res) => {
    let responseObj = {};

    try {
        const result = await emailPreferenceService.updateEmailPreference(req.body);
        responseObj = Util.response(result.code, result.data);
    } catch (e) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    }

    res.json(responseObj);
}

module.exports = addEmailPreference;