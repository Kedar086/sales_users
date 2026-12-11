'use strict';
const networkollUser = require('../models/cp_network_users');
const Dao = require('./dao');

class NetworkUsereData extends Dao {

    constructor() {
        super(networkollUser);
    }
}
module.exports = new NetworkUsereData();