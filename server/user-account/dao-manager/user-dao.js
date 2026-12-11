'use strict';
const user = require('../models/cp_user');
const Dao = require('./dao');

class UserData extends Dao {

    constructor() {
        super(user);
    }
}
module.exports = new UserData();