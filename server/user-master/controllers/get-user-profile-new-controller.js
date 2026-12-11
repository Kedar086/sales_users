'use strict';
const {getUserProfileServices} = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const logger = require('../../utils/logger').logger;


const getUserProfile = async (req, res) => {
    let requestObject = req.query;
    let responseObject ={};
    try {
        let response = await getUserProfileServices.getUserProfileNew(requestObject);
        responseObject = Util.response(response.code,response.data);

    } catch (error) {
        responseObject =  Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};

module.exports=getUserProfile;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    userId: 13,
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        getUserProfile(req, res);
    })()
}