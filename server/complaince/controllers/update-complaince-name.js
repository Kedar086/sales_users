"use strict";

const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");
const updateComplainceService = require("../services");

const updateComplainceName = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {
        let { name, userId } = req.body
        let response = await updateComplainceService.updateComplainceName(name, userId);
        let responseSet = response.data.affectedRows == 1 ? "DATA UPDATED SUCESSFULLY" : "DATA ALREADY UPDATED"
        res.json(Util.response(response.code, responseSet, response.message));
    } catch (error) {
        logger.error({
            err: error,
            methodName: "updateComplainceName",
            fileName: path.basename(__filename),
        });
        res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
    }
};

module.exports = updateComplainceName;

/**********************/
if (require.main === module) {
    (function () {
        var req = {},
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                },
            };
        updateComplainceName(req, res);
    })();
}
