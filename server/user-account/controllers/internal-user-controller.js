"use strict";
const {internalUserService} = require("../services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");



const addInternalUser = async (req, res)=>{
    let responseObject={};
    try {
        const response= await internalUserService.addUser(req.body);  
        responseObject = Util.response(
            response.code,
            response.data,
            response.message
          );
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: "addInternalUser",
            fileName: path.basename(__filename)
        })
    }
    return res.json(responseObject);
};

const deleteInternalUser= async (req,res)=>{
    let responseObject={};
    try {
        let response= await internalUserService.deleteUser(req.body);
        responseObject = Util.response(
            response.code,
            response.data,
            response.message
          );
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: "deleteInternalUser",
            fileName: path.basename(__filename)
        })
    }
    return res.json(responseObject);
}

const getInternalUserList= async (req,res)=>{
    let responseObject={};
    try {
        let response= await internalUserService.getList(req.query);
        let columns= [
            {
                "header": "UserName",
                "key": "userName",
                "type": "string",
                "isVisible": true
            },
            {
                "header": "PokerCash",
                "key": "pokerCash",
                "type": "string",
                "isVisible": true
            },
            {
                "header": "PokerFreeroll",
                "key": "pokerFreeroll",
                "type": "string",
                "isVisible": true
            },
            {
                "header": "Action",
                "type": "action",
                "data": [
                    {
                        "name": "Delete User",
                        "dialog": "popup",
                        "url": "/v1/user/delete-internal-user",
                    }
                    
                ],
                "isVisible": true
            }
        ]
        response.data.columns = columns;
        responseObject = Util.response(
            response.code,
            response.data,
            response.message
        );
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: "getList",
            fileName: path.basename(__filename)
        })
    }
    
    return res.json(responseObject);
}

module.exports={
    addInternalUser,
    deleteInternalUser,
    getInternalUserList
}



