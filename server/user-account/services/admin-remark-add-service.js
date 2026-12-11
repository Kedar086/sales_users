"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { getUserInfo, adminDuplicateRemarks, addadminRemarks } = require("../dao-manager/raw-queries-dao");

const adminRemarkAdd = async ({ remarks, parent_id, adminId }) => {
  let response = Util.responseFormat();
  try {
    // Checking required fields
    console.log(parent_id)
    parent_id = parseInt(parent_id)
    console.log(parent_id)
    if (!remarks || parent_id < 0 ) {
      throw new Error("Please send all the required fields");
    }

    // Fetching admin details
    // const adminQuery = `select * from cp_user where ${
    //   isNaN(Number(parent_id)) ? "user_name" : "user_id"
    // } = "${parent_id}"`;
    // const [[admin]] = await cardPlayPool.query(adminQuery);
    // const admin = await getUserInfo(parent_id)
    // if (!admin) throw new Error("Admin not found");

    // Fetching user details
    // const addedByQuery = `select * from cp_user where ${
    //   isNaN(Number(id)) ? "user_name" : "user_id"
    // } = "${id}"`;
    // const [[addedBy]] = await cardPlayPool.query(addedByQuery);
    const addedBy = await getUserInfo(adminId)
    if (!addedBy) throw new Error("User not found");

    // // Checking for duplicate remarks
    // const duplicateRemarkQuery = `select * from cp_admin_remarks where remarks = "${remarks}" and parent_id = ${admin.user_id}`;
    // const [[duplicateRemark]] = await cardPlayPool.query(duplicateRemarkQuery);
    const duplicateRemark = await adminDuplicateRemarks(remarks, parent_id)
    if (duplicateRemark) throw new Error("duplicate remark");

    // // Adding remarks
    // let remarksInsertQuery =
    //   "INSERT INTO `cp_admin_remarks`(`parent_id`, `level`, `remarks`, `status`, `added_by`, `added_on`) VALUES (?,?,?,?,?,?)";
    // await cardPlayPool.query(remarksInsertQuery, {
    //   replacements: [
    //     admin.user_id,
    //     0,
    //     remarks,
    //     1,
    //     id,
    //     parseInt(Date.now() / 1000),
    //   ],
    // });

    await addadminRemarks(remarks,parent_id, adminId)
    response.status = "success";
    response.message = "Remarks added successfully";
  } catch (error) {
    logger.error({
      err: error,
      methodName: "adminRemarkAdd",
      fileName: path.basename(__filename),
    });
    response.code = 400;
    response.message = error.message;
    response.status = "fail";
  }
  return response;
};

module.exports = adminRemarkAdd;
