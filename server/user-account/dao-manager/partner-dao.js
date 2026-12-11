'use strict';
const partner = require('../models/cp_partners');
const Dao = require('./dao');

class Partner extends Dao {
  constructor () {
    super(partner);
  }
}

module.exports = new Partner();
