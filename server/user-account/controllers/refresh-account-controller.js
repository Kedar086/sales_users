const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const services = require("../services");
const responseCode = require("../../utils/response-code");

const refreshAccount = async(req,res) =>{
    let responseObject={};
    try {
        let reqParams = (req.method === 'GET') ? req.query : req.body;
        let response= await services.refreshAccount(reqParams);
        responseObject=Util.responseFormat(
            response.code,
            response.message,
            response.data
        )

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: "refreshMobile",
            fileName: path.basename(__filename),
          });
    }
    return res.json(responseObject);
}

module.exports = refreshAccount;
