'use strict';
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const modulesData = require('./module-details');

module.exports = class ModuleServices {

    static async getUserModule({adminId, moduleId}) {
        let response = utils.responseFormat();
        try {
            let keys = Object.keys(modulesData);
            if(moduleId > keys.length) {
                response.code = responseCode.INVALID_MODULE_ID;
                return response;
            }
            response.data ={ module: modulesData[keys[moduleId]]};
            return response;
        } catch (e) {
            throw e;
        }
    }

};