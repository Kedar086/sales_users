'use strict';
const userMaster = require('../models/user');
const MongoDao = require('./mongo-dao');

class UserMaster extends MongoDao {
    constructor() {
        super(userMaster);
    }
}

module.exports = new UserMaster();