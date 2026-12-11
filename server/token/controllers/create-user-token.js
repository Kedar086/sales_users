'use strict';
const tokenizer = require('../../redis/token-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;

async function createUserToken(request, response, next) {
    const reqParams = request.body;

    try {
        let responseObject = {}
        if(reqParams.userId === null || typeof reqParams.userId === "undefined"){
            responseObject = Util.response(responseCode.INVALID_REQUEST_PARAMS, []);
            return response.json(responseObject);
        }
        let resp = await tokenizer.setToken(reqParams);
        responseObject = Util.response(responseCode.SUCCESS, resp);
        return response.json(responseObject);

    } catch (err) {
        let responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, []);
        return response.json(responseObject);
    }
}

module.exports = createUserToken;


/*---------------------------------------------*/
if (require.main === module) {
    (async function () {
        let request = {
            userId: 13
        }
        //  let token = await TokenManager.setToken(user);
        // console.log("token::::::::::::::::::::::", token)


    })();
}