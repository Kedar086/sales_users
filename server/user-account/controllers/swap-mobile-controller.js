const logger = require("../../utils/logger").logger;
const path = require("path");
const services = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");


const swapMobile = async (req,res)=>{
    let responseObject={}
    try {
        let response= await services.swapMobileService(req.body);
        responseObject= Util.response(
            response.code,
            response.data,
            response.message
        )
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: 'swapMobile',
            fileName: path.basename(__filename)
        });
    }
    return res.json(responseObject)
}

module.exports=swapMobile;