'use strict';
const userRestrcitionCheck = require('../models/user_restricition_check');
const MongoDao = require('./mongo-dao');

class UserRestrcitionCheck extends MongoDao {

    constructor() {
        super(userRestrcitionCheck);
    }
}

module.exports = new UserRestrcitionCheck();