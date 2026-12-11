'use strict';
const unsubscribeQuery = require('../models/cp_unsubscribe_query');
const Dao = require('./dao');

class UnsubscribeQuery extends Dao {

    constructor() {
        super(unsubscribeQuery);
    }
}

module.exports = new UnsubscribeQuery();
