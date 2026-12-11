'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;

const geoBlocking = async (req, res) => {
    try {
        res.status(200).send({"hello":"geoblocking"});
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'geoBlocking',
            fileName: path.basename(__filename)
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));        
    }
}
module.exports = geoBlocking;
