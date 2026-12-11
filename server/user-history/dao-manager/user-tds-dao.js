'use strict';
const userTds = require('../models/cp_user_tds');
const logger = require('../../utils/logger').logger;
const path= require('path');

const Dao = require('./dao');

class UserTds extends Dao {

    constructor() {
        super(userTds);
    }
}

module.exports = new UserTds();
