'use strict';
const utils = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const MessagePublisher = require('../../utils/message_publisher');

class UpdateWebengageAttributesService {
    static async updateUsersWebengageAttributes(req) {
        let response = utils.responseFormat();
        logger.info({req}, '-> req');
        let {userId,systemAttributes,customAttributes} = req;
        MessagePublisher.publish('UPDATE_WEBENGAGE_ATTRIBUTES', { userId,systemAttributes,customAttributes});
        return response;
    }
}

module.exports = UpdateWebengageAttributesService;