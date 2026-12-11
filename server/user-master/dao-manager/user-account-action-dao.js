'use strict';
const userAccountAction = require('../models/cp_user_account_action');
const Dao = require('./dao');

class UserAccountActionData extends Dao {

    constructor() {
        super(userAccountAction);
    }
}
module.exports = new UserAccountActionData();