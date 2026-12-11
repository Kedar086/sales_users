"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { updateAdminRemarks } = require("../dao-manager/raw-queries-dao");

const adminRemarkUpdate = async ({ remarks, parent_id, id }) => {
  let response = Util.responseFormat();
  try {
    // Checking required fields
    if (!remarks || !parent_id || !id) {
      throw new Error("Please send all the required fields");
    }

    // // Fetching admin details
    // const adminQuery = `select * from cp_user where ${
    //   isNaN(Number(parent_id)) ? "user_name" : "user_id"
    // } = "${parent_id}"`;
    // const [[admin]] = await cardPlayPool.query(adminQuery);
    const admin = await getUserInfo(parent_id)
    if (!admin) throw new Error("Admin not found");

    // Fetching user details
    // const addedByQuery = `select * from cp_user where ${
    //   isNaN(Number(id)) ? "user_name" : "user_id"
    // } = "${id}"`;
    // const [[addedBy]] = await cardPlayPool.query(addedByQuery);
    // if (!addedBy) throw new Error("User not found");

    // Checking for existing remarks
    // const remarkExistQuery = `select * from cp_admin_remarks where id = "${id}"`;
    // const [[remarkExist]] = await cardPlayPool.query(remarkExistQuery);
    const remarkExist = await adminRemarksListById(id)
    if (!remarkExist) throw new Error("No remarks exist");

    // Updating remarks
    // let remarksUpdateQuery = `update cp_admin_remarks set remarks = "${remarks}", parent_id = ${admin.user_id} where id=${id}`;
    // await cardPlayPool.query(remarksUpdateQuery);
    await updateAdminRemarks(remarks, admin.user_id, id)
    response.status = "success";
    response.message = "Remarks updated successfully";
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarkUpdate",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
    response.status = "fail";
  }
  return response;
};

module.exports = adminRemarkUpdate;
