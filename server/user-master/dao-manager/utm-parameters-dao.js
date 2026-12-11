'use strict';
const model = require('../models/cp_utm_parameters');
const Dao = require('./dao');

class UtmParameters extends Dao {
    constructor() {
        super(model);
    }
}

module.exports = new UtmParameters();