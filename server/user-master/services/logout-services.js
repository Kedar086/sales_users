'use strict';

const logger = require('../../utils/logger').logger;
const tokenManager = require('../../redis/token-manager');
const utils = require('../../utils/utils');


const logout = async (reqBody) => {
    let responseObject =utils.responseFormat() ;
    try {

        let token = reqBody.token;
        if(reqBody.clientName == "web_desktop"){
            logger.info(reqBody,'logout from website')
        }else{
            await tokenManager.removeToken(token);
        }
        return responseObject
    } catch (error) {
        throw error;
    }



};

module.exports= logout;