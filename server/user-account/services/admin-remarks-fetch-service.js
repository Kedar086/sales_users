"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const responseCode = require("../../utils/response-code");
const { getAdminRemarksList , getMasterAdminRemarksList } = require("../dao-manager/raw-queries-dao");

const generateHeaderList = (arr, include) => {
  let final = [];
  Object.keys(arr[0]).forEach((item) => {
    if (include.includes(item)) {
      let header = item.split("_").join(" ");
      header = header.charAt(0).toUpperCase() + header.slice(1);
      final.push({
        header,
        key: item,
        type: typeof arr[0][item] === "number" ? "number" : "string",
        isVisible: true,
      });
    }
  });
  final.push({
    header: "Action",
    type: "action",
    data :  [{
      name: "Delete",
      dialog: "popup",
      url: "/user/admin-remarks",   

    }],
    isVisible: true,
  });
  return final;
};

const adminRemarksFetch = async () => {
  let responseObject = Util.responseFormat();
  try {
        
    // Fetching list of name change requests based on input
    const list = await getAdminRemarksList()
    if (list.length === 0) response.message = "No data found";

    // attaching data to the response
    const columns = generateHeaderList(list, ["id","remarks", "parent_remarks"]);
    responseObject.code = responseCode.SUCCESS;
    responseObject.data = {
      columns,
      list,
    };
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarksFetch",
      fileName: path.basename(__filename),
    });
    responseObject.code = 400;
    responseObject.message = error.message;
  }
  return responseObject;
};

const masterAdminRemarksFetch = async () => {
  let responseObject = Util.responseFormat();
  try {
        
    // Fetching list of name change requests based on input
    const list = await getMasterAdminRemarksList()
    console.log(list)
    if (list.length === 0) response.message = "No data found";
    responseObject.code = responseCode.SUCCESS;
    responseObject.data = list
    
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarksFetch",
      fileName: path.basename(__filename),
    });
    responseObject.code = 400;
    responseObject.message = error.message;
  }
  return responseObject;
};

module.exports = { adminRemarksFetch, masterAdminRemarksFetch } 
