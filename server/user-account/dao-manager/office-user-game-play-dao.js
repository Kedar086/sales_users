'use strict';
const internalUser = require('../models/cp_office_user_game_play');
const Dao = require('./dao');

class officeUserGamePlayData extends Dao {

    constructor() {
        super(internalUser);
    }
}

module.exports = new officeUserGamePlayData();