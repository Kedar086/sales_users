"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { adminRemarksListById, deleteAdminRemarks, getUserInfo } = require("../dao-manager/raw-queries-dao");

const adminRemarkDelete = async (id, adminId ) => {
  let response = Util.responseFormat();
  try {
    // Checking required fields
    if (!id) {
      throw new Error("Please send all the required fields");
    }

    // Fetching admin details
    // const userQuery = `select * from cp_user where ${
    //   isNaN(Number(user_id)) ? "user_name" : "user_id"
    // } = "${user_id}"`;
    // const [[user]] = await cardPlayPool.query(userQuery);
    // const user = await getUserInfo(user_id)
    // if (!user) throw new Error("User not found");

    // Checking for existing remarks
    const remarkExist = await adminRemarksListById(id)
    if (!remarkExist) throw new Error("No remarks exist");

    // Updating remarks
    await deleteAdminRemarks(adminId, id)  

    response.status = "success";
    response.message = "Remarks deleted successfully.";
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarkDelete",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
  }
  return response;
};

module.exports = adminRemarkDelete;
