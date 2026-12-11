const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const {refreshMobileService} = require("../services");



const refreshMobile = async (req,res)=>{
    let responseObject={};
    try {
        let response= await refreshMobileService.refreshMobile(req.body);
        responseObject = Util.response(
            response.code,
            response.data,
            response.message
          );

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

const refreshMobileList = async (req,res)=>{
    let responseObject={};
    try {
        let response= await refreshMobileService.refreshMobileList(req.query);
        responseObject = Util.response(
            response.code,
            response.data,
            response.message
          );
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: "refreshMobileList",
            fileName: path.basename(__filename),
          });
    }
    return res.json(responseObject);
} 

module.exports={
    refreshMobile,
    refreshMobileList,
}