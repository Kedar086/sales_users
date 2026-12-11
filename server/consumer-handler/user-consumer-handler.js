'use strict';
const Util = require('../utils/utils');
const responseCode = require('../utils/response-code');
const logger = require('../utils/logger').logger;
const path = require('path');
const apm = require('elastic-apm-node');
const UserSourceServices = require('../user-master/services/user-source-service');
const DeviceIpMasterServices = require('../user-master/services/device-ip-master-service');

// common user consumer controller
class UserConsumerHandler {
    async eventsHandler(requestObj) {
        let responseObject = {};
        let trans = null;
        try {
            requestObj = JSON.parse(requestObj);
            const {  eventName, eventData} = requestObj;

            logger.info({
                requestObj,
                msg: 'User Consumer Data'
            });

            let response = {};

            switch (eventName) {
                case 'APPSFLYER_SIGN_UP':
                    response = await UserSourceServices.updateSourceOnSignupEvent(eventData);
                    break;
                case 'CAPTURE_DEVICE_DATA':
                    await DeviceIpMasterServices.insertDeviceDetails(eventData);
                    break;
                default:
                    logger.warn('Event name does not match!');
                    response.code = responseCode.INVALID_PARAMETER;
                    response.data = {};
                    break;
            }
            responseObject = Util.response(response.code, response.data, response.message || undefined);
        } catch (error) {
            responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
            logger.error({
                err: error,
                methodName: 'UserConsumerHandler',
                fileName: path.basename(__filename)
            });
        } finally { // every time will execute
            if (trans != null) {
                trans.result = 'success'
                trans.end(); // end the transaction
            }
            return responseObject;
        }
    }
}

module.exports = new UserConsumerHandler();

