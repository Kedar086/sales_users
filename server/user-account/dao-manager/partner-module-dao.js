'use strict';
const partnerModule = require('../models/cp_partner_module');
const Dao = require('./dao');

class PartnerModule extends Dao {
  constructor () {
    super(partnerModule);
  }
}

module.exports = new PartnerModule();
