'use strict';
const Util = require('./utils');
const constant = require('./constants');
const logger = require('./logger').logger;
const path = require('path');
const config = require('../../bin/config');

module.exports = class Communication {
    static async processDisputeComm({userId, emailTemplate, smsTemplate, templateData}) {
        let response = Util.responseFormat();

        try {
            if (emailTemplate && emailTemplate != null && emailTemplate != '' ) {                
                //templateData = JSON.parse(JSON.stringify(templateData))
               
                // mail send
                await Util.post(constant.SEND_EMAIL, {
                    userId: userId,
                    devName: emailTemplate,
                    templateData: templateData
                });
            }

            if (smsTemplate && smsTemplate != null && smsTemplate != '') {
               // templateData = JSON.parse(JSON.stringify(templateData))
               
                // sms send

                await Util.post(constant.SEND_SMS, {
                    userId: userId,
                    devName: smsTemplate,
                    templateData: templateData
                });
            }


        } catch (error) {
            console.log(error);
            logger.error({
                err: error,
                methodName: 'processDisputeComm',
                fileName: path.basename(__filename)
            });
        }

        return response;

    }


};