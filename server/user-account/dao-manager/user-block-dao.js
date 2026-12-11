'use strict';
const blockuser = require('../models/cp_user_block');
const Dao = require('./dao');

class userBlock extends Dao {
  constructor () {
    super(blockuser);
  }
}

module.exports = new userBlock();