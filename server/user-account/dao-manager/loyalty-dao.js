'use strict';
const loyalty = require('../models/cp_loyalty');
const Dao = require('./dao');

class LoyaltyData extends Dao {

    constructor() {
        super(loyalty);
    }
}

module.exports = new LoyaltyData();