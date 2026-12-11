'use strict';
const services = require('../services')
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');


const updateProfileController = async (req, res) => {
    let requestObject = req.body;
    let responseObject = null;

    try {
        
        let response = await services.updateProfile(requestObject);
        responseObject = Util.response(response.code, response.data, response.message);


    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR,error);
    }
    res.json(responseObject);
};


module.exports =  updateProfileController;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                body: {
                    userId: 13,
                    firstName: '    ',
                    callFrom: '12:00'
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
            updateProfileController(req, res);
    })()
}
