'use strict';
const utils = require('../../utils/utils');
const { API_REAL_TO_VIP } = require('../../utils/constants')
module.exports = class UserChipServices {

    static async realToVip({ userId, amount }) {
        let response = utils.responseFormat();
        try {
            response = await utils.post(API_REAL_TO_VIP, { userId, amount });
            return response;
        } catch (e) {
            throw e;
        }
    }

};