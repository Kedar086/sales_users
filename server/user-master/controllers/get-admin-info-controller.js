'use strict';
const {userServices} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;


const getAdminInfo = async (req, res) => {
    let requestObject = req.query;
    let responseObject ={};
    try {
        let response = await userServices.getAdminInfo(requestObject);
        responseObject = Util.response(response.code,response.data);

    } catch (error) {
        responseObject =  Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};

module.exports=getAdminInfo;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    userName: 'mohit',
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        getAdminInfo(req, res);
    })()
}