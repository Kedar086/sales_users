'use strict';

const tokenManager = require('../../redis/token-manager');
const utils = require('../../utils/utils');


const logout = async ({token}) => {
    let responseObject =utils.responseFormat() ;
    try {
        await tokenManager.removeToken(token,true)
        return responseObject
    } catch (error) {
        throw error
    }



};

module.exports= logout;