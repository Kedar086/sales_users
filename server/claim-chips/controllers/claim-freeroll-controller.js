const { claimFreerollService } = require('../services');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');


const claimFreeroll = async (req, res) => {
    let responseObj = {};
    try {
        const result = await claimFreerollService.reloadChips(req.query);
        responseObj = Util.response(result.code, result.data, result.message);
    } catch (error) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
        logger.error({
            error: error.stack,
            methodName: 'claimFreeroll',
            fileName: path.basename(__filename)
        });
    }
    res.send(JSON.stringify(responseObj));
}

module.exports = claimFreeroll;