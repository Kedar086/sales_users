'use strict';
const userLoginHistory = require('../models/user_login_history');
const logger = require('../../utils/logger').logger;
const path= require('path');

const MongoDao = require('./mongo-dao');

class UserLoginHistory extends MongoDao {

    constructor() {
        super(userLoginHistory);
    }
}

module.exports = new UserLoginHistory();
