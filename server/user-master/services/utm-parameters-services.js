'use strict';
const {
    utmParametersDao,
    userDao,
    userSourceDao
} = require('../dao-manager')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const modulesData = require('./module-details');

module.exports = class UtmServices {

    static async updateFTDSource({userId, appFlyerId,source,clientName}) {
        let response = utils.responseFormat();
        try {
            await utmParametersDao.update({userId}, {
                ftdFlyerId:appFlyerId,
                ftdSource: source,
                ftdClientName: clientName
            });

            return response;
        } catch (e) {
            throw e;
        }
    }

};