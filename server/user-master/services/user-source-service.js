'use strict';
const {
    userSourceDao
} = require('../dao-manager')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const modulesData = require('./module-details');
const responseMessage = require('../../utils/response-message');
const MessagePublisher = require('../../utils/message_publisher');
module.exports = class UserSourceServices {

    static async updateSourceOnSignupEvent(params) {
        let response = utils.responseFormat();
        try {

            const {  userId, media_source, campaign} = params;
            let userSource = (await userSourceDao.findOne({ userId: userId })) || null;
            console.log("userSource :", userSource,"for user Id: ",userId);
            if (userSource && (userSource.name == 'null' || userSource.name == '')) {
                await userSourceDao.update({ userId }, {
                    name: media_source,
                    utmCampaign: campaign
                });
                MessagePublisher.publish('APPSFLYER_SIGN_UP_REQUEST', { userId: userId, source:media_source});
            }
            return response;
        } catch (error) {
            console.error("userSource -",error);
            logger.error({
                error: error,
                stack: error.stack,
                methodName: "updateSourceOnSignupEvent",
                fileName: path.basename(__filename),
              });
            throw error;
        }
    }

    static async updateUserSourceName(params) {
        let response = utils.responseFormat();
        try {

            const {userId, name} = params;
            let userSource = (await userSourceDao.findOne({ userId: userId })) || null;
            
            if (userSource && (userSource.name == 'null' || userSource.name == '')) {
                await userSourceDao.update({ userId }, {
                    name: name,
                    
                });
            }
            else{
                response.message=responseMessage[responseCode.SOURCE_NAME_EXIST];
            }
            return response;
        } catch (error) {
            logger.error({
                error: error,
                stack: error.stack,
                methodName: "updateUserSourceName",
                fileName: path.basename(__filename),
              });
            throw error;
        }
    }

};