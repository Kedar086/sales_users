'use strict';
const freerollUser = require('../models/cp_freeroll_users');
const Dao = require('./dao');

class FreerollUsereData extends Dao {

    constructor() {
        super(freerollUser);
    }
}
module.exports = new FreerollUsereData();