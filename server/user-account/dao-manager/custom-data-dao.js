'use strict';
const customData = require('../models/cp_custom_data');
const Dao = require('./dao');

class CustomData extends Dao {
  constructor () {
    super(customData);
  }
}

module.exports = new CustomData();
