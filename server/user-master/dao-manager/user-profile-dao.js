'use strict';
const userProfile = require('../models/cp_user_profile');
const Dao = require('./dao');

class UserProfileData extends Dao {

    constructor() {
        super(userProfile);
    }
}
module.exports = new UserProfileData();