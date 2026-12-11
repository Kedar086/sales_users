'use strict';
const partnerModulePermission = require('../models/cp_partner_module_permission');
const Dao = require('./dao');

class PartnerModulePermission extends Dao {
  constructor () {
    super(partnerModulePermission);
  }
}

module.exports = new PartnerModulePermission();
