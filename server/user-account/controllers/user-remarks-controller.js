"use strict";
const { userBankingDetails } = require("../services");
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");

class userRemarksController {
  async insertUserProfileRemarks(req, res) {
    let responseObject = {};

    try {
      let { userId, remarks,reason, adminName } = req.body;
      let author = adminName || req.body.author;

      console.log("=================adminname = =================")
      console.log(author)


      const userAccount = await userBankingDetails.insertUserProfileRemarks(
        userId,
        remarks,
        reason,
        author
      );
      responseObject = Util.response(responseCode.SUCCESS, {});
    } catch (error) {
      logger.error({
        err: error,
        methodName: "insertUserProfileRemarks",
        fileName: path.basename(__filename),
      });
      responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, {});
    }
    return res.json(responseObject);
  }

  async getUserProfileRemarks(req, res) {
    let responseObject = {};

    try {
      const userRemarks = await userBankingDetails.getUserProfileRemarks(
        req.query
      );

      const columns = [
        { header: "Remarks",key: "remarks",type: "string",isVisible: true },
        { header: "Author",key: "author",type: "string",isVisible: true },
        { header: "Added On",key: "addedOn",type: "dateTime",isVisible: true },
        
      ]
      var list = []
      if (userRemarks.length > 0) {       
        list  = userRemarks.map(data => {

          return  {
            remarks : data.remarks,
            author: data.author,
            addedOn : data.added_on
          } 
        });       
    }

    
      responseObject = Util.response(responseCode.SUCCESS);
      responseObject.data = { columns, list}
    } catch (error) {
      logger.error({
        err: error,
        methodName: "getUserProfileRemarks",
        fileName: path.basename(__filename),
      });
      responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, {});
    }
    return res.json(responseObject);
  }
}

module.exports = new userRemarksController();
