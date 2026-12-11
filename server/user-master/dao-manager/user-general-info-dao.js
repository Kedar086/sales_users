'use strict';
const userGeneralInfo = require('../models/cp_user_general_info');
const path = require('path');
const logger = require('../../utils/logger').logger;
const Dao = require('./dao');

class UserGeneralInfo extends Dao {
    constructor() {
        super(userGeneralInfo);
    }
}

module.exports = new UserGeneralInfo()