'use strict';
const { userBlock } = require('../models');
const Dao = require('./dao');

class UserBlockData extends Dao {

    constructor() {
        super(userBlock);
    }
}
module.exports = new UserBlockData();