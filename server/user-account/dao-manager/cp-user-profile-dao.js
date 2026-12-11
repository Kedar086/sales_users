'use strict';
const cpuserProfileDao = require('../models/cp_user_profile');
const Dao = require('./dao');

class CpuserProfile extends Dao {
  constructor () {
    super(cpuserProfileDao);
  }
}

module.exports = new CpuserProfile();