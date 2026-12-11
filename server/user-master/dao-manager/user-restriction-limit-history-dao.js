'use strict';
const userRestrcitionLimitHistory = require('../models/user_restricition_limit_history');
const MongoDao = require('./mongo-dao');

class UserRestrcitionLimitHistory extends MongoDao {

    constructor() {
        super(userRestrcitionLimitHistory);
    }
}

module.exports = new UserRestrcitionLimitHistory();