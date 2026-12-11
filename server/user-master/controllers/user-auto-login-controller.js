'use strict';
const {
    loginServices
} = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

async function userAutoLogin(request, response) {
     let responseObject = Util.response(responseCode.AUTHENTICATION_FAILED);
     try {
          let reqParams = request.query;
          
          if(!('ip' in reqParams)) {
               reqParams.ip = Util.getIp(request);
          }
          let loginResponse = await loginServices.userAutoLogin(reqParams);
          responseObject = Util.response(loginResponse.code, loginResponse.data)
     } catch (error) {
          logger.error({
               error,
               stack : error.stack,
               methodName: 'userLogin',
               fileName: path.basename(__filename)
          });
          //please don not change the response code here
          responseObject = Util.response(responseCode.SUCCESS,{});
     }
     return response.json(responseObject);
}

module.exports = userAutoLogin;