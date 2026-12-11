'use strict';
const userProfileRemark = require('../models/cp_user_profile_remark');
const Dao = require('./dao');

class UserProfileRemarkData extends Dao {

    constructor() {
        super(userProfileRemark);
    }
}
module.exports = new UserProfileRemarkData();