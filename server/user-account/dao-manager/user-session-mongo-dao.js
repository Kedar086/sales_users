'use strict';
const userSession = require('../models/user-session');
const MongoDao = require('./mongo-dao');

class UserSession extends MongoDao {

    constructor() {
        super(userSession);
    }
}

module.exports = new UserSession();
