'use strict';
const path                 = require('path');
const registrationServices = require('../services/registration-services')
const jwt                  = require('jsonwebtoken');
const tokenManager         = require('../../redis/token-manager');
const constants            = require('../../utils/constants');
const utils            = require('../../utils/utils');
const config               = require('../../../bin/config');
const { rawQueriesDao }    = require('../dao-manager');

class ThirdParty {
    static async checkNetworkUser(requestObject) {
        try {
            let response = utils.responseFormat()
            let networkUserdata = await rawQueriesDao.checkNetworkUser(requestObject);
            response.data = networkUserdata
            return response
        } catch (error) {
            throw error;
        }

    }

}
module.exports = ThirdParty
