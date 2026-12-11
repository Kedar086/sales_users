'use strict';
const {userAutoLoginHistory} = require('../models');

const MongoDao = require('./mongo-dao');

class UserAutoLoginHistory extends MongoDao {

    constructor() {
        super(userAutoLoginHistory);
    }
}

module.exports = new UserAutoLoginHistory();
