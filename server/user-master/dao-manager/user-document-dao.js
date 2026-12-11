'use strict';
const userDoc = require('../models/cp_user_document');
const path = require('path');
const logger = require('../../utils/logger').logger;
const Dao = require('./dao');

class userDocument extends Dao {
    constructor() {
        super(userDoc);
    }
}

module.exports= new userDocument()