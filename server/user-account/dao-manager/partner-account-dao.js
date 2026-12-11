'use strict';
const partnerAccount = require('../models/cp_partner_account');
const Dao = require('./dao');

class PartnerAccount extends Dao {
  constructor () {
    super(partnerAccount);
  }
}

module.exports = new PartnerAccount();
