'use strict';
const game_accounts = require('../models/cp_game_accounts');
const Dao = require('./dao');

class GameAccountData extends Dao {

    constructor() {
        super(game_accounts);
    }
}

module.exports = new GameAccountData();