"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const chalk = require("chalk");
const { getBlockedUser, getUserInfo } = require("../dao-manager/raw-queries-dao");
const { date } = require("@hapi/joi");
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const constant = require('../../utils/constants');
const moment = require('moment-timezone');
const generateHeaderList = (blockType) => {
    let final = [
        {
            "header": "BlockRefId",
            "key": "blockRefId",
            "type": "number",
            "isVisible": true
        },
        {
            "header": "UserId",
            "key": "userId",
            "type": "number",
            "isVisible": true
        },
        {
            "header": "UserName",
            "key": "userName",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "BlockType",
            "key": "blockTypes",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "BlockTypes",
            "key": "blockType",
            "type": "number",
            "isVisible": false
        },
        {
            "header": "BlockTime",
            "key": "blockTime",
            "type": "dateTime",
            "isVisible": true
        },
        {
            "header": "UnblockTime",
            "key": "unblockTime",
            "type": "dateTime",
            "isVisible": true
        },
        {
            "header": "Remarks",
            "key": "remarks",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "Reason",
            "key": "reason",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "BlockRequestedBy",
            "key": "blockRequestedBy",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "UnblockRequestedBy",
            "key": "unblockRequestedBy",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "UnblockRemarks",
            "key": "unblockRemarks",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "RequestedDate",
            "key": "requestedDate",
            "type": "dateTime",
            "isVisible": true
        },
        {
            "header": "ApprovedBy",
            "key": "approvedBy",
            "type": "string",
            "isVisible": true
        },
        {
            "header": "ApproveDate",
            "key": "approveDate",
            "type": "dateTime",
            "isVisible": true
        },
        {
            "header": "Action",
            "type": "action",
            "data": [
                {
                    "name": "Approve",
                    "url": "/game/v1/user/approve-block-user"
                },
                {
                    "name": "Cancel",
                    "url": "/game/v1/user/approve-block-user"
                }
            ],
            "isVisible": true
        }
    ]

    if (blockType == 2 || blockType == 3) {
        let checkBoxObj = {
            "header": "CheckBox",
            "key": "",
            "type": "checkList",
            "isVisible": true
        }
        final.unshift(checkBoxObj);
    }

    return final;
}

const userBlockList = async ({
    fromDate,
    toDate,
    userId,
    blockReason = "",
    blockType,
}) => {
    let response = Util.responseFormat();
    try {

        fromDate = moment(fromDate).unix();
        toDate = moment(toDate).endOf('day').unix();

        //   // check if user is passed and validate and add user to query
        // if (user) {
        //   const userQuery = `select * from cp_user where ${
        //     isNaN(Number(user)) ? "user_name" : "user_id"
        //   } = "${user}"`;
        //   const [[fetchedUser]] = await cardPlayPool.query(userQuery);
        //   if (fetchedUser) query += ` and user_id = ${fetchedUser.user_id}`;
        //   else throw new Error("User not found");
        // }

        if (userId) {
            const userInfo = await getUserInfo(userId);
            if (!userInfo) throw new Error("User not found");
        }



        // Generic query
        // let query = `select * from cp_user_block where linux_modified_on between ${fromDate} and ${toDate} and status = 0`;



        // if (blockReason) query += ` and reason like "%${blockReason}%"`;

        // if (blockType) query += ` and block_type = ${blockType}`;

        // // Fetching list of name change requests based on input
        // const [list] = await cardPlayPool.query(query);
        var list = await getBlockedUser(fromDate, toDate, blockReason, blockType, userId = "");
        if (list.length === 0) {
            response.code = responseCode.SUCCESS;
            response.message = responseMessage[responseCode.No_Record_Found];
            return response;
        }
        if (list.length > 0) {
            list = list.filter(async (data) => {
                data.blockTime = new Date(data.approveDate * 1000);
                data.approveDate = data.approveDate && new Date(data.approveDate * 1000);
                data.requestedDate = data.requestedDate && new Date(data.requestedDate * 1000);
                data.unblockTime = ''
                data.blockTypes = data.blockType == 3 ? "Permanent Blocked" : '';
                return await data
            })
        }
        const columns = generateHeaderList(blockType);
        response.data = {
            columns,
            list,
        };
    } catch (error) {
        logger.error({
            err: error,
            methodName: "userBlockList",
            fileName: path.basename(__filename),
        });
        response.code = responseCode.SOME_INTERNAL_ERROR;
        response.message = error.message;
    }
    return response;
};

module.exports = userBlockList;
